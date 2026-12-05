import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/** Generate a short, uppercase, human-readable pass code e.g. "YW-K4M9PX" */
function generatePassCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars like 0/O, 1/I
  let code = 'YW-';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, eventId, role, partySize } = body;

    if (!name || !email || !phone || !eventId) {
      return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 400 });
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const supabase = await createClient();

    // 1. Fetch the event to validate it exists and is published
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .eq('is_published', true)
      .single();

    if (eventError || !event) {
      return NextResponse.json({ error: 'Event not found or no longer available.' }, { status: 404 });
    }

    // 2. Check capacity
    if (event.capacity) {
      const { count } = await supabase
        .from('rsvps')
        .select('id', { count: 'exact', head: true })
        .eq('event_id', eventId);
      if ((count ?? 0) >= event.capacity) {
        return NextResponse.json({ error: 'Sorry, this event is fully booked.' }, { status: 409 });
      }
    }

    // 3. Check for duplicate RSVP
    const { data: existing } = await supabase
      .from('rsvps')
      .select('pass_code')
      .eq('event_id', eventId)
      .eq('email', email.toLowerCase())
      .single();

    if (existing) {
      // Return existing pass code instead of an error — helpful UX
      return NextResponse.json({ 
        success: true, 
        passCode: existing.pass_code,
        eventSlug: event.slug,
        alreadyRegistered: true 
      });
    }

    // 4. Generate a unique pass code (retry on collision)
    let passCode = '';
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = generatePassCode();
      const { data: collision } = await supabase
        .from('rsvps')
        .select('id')
        .eq('pass_code', candidate)
        .single();
      if (!collision) {
        passCode = candidate;
        break;
      }
    }

    if (!passCode) {
      return NextResponse.json({ error: 'Could not generate a pass code. Please try again.' }, { status: 500 });
    }

    // 5. Insert RSVP (include optional role & party_size when supported by schema)
    const baseInsert = {
      event_id: eventId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      pass_code: passCode,
    };

    const parsedPartySize = Number.isFinite(Number(partySize)) && Number(partySize) >= 1
      ? Math.floor(Number(partySize))
      : undefined;
    const cleanRole = typeof role === 'string' && role.trim() ? role.trim() : undefined;

    const extendedInsert = {
      ...baseInsert,
      ...(cleanRole ? { role: cleanRole } : {}),
      ...(parsedPartySize !== undefined ? { party_size: parsedPartySize } : {}),
    };

    let { error: insertError } = await supabase.from('rsvps').insert(extendedInsert);

    // Fallback to base columns if the optional role/party_size migration has not been applied yet
    if (
      insertError &&
      (cleanRole || parsedPartySize !== undefined) &&
      (insertError.code === '42703' || insertError.code === 'PGRST204')
    ) {
      ({ error: insertError } = await supabase.from('rsvps').insert(baseInsert));
    }

    if (insertError) {
      console.error('RSVP insert error:', insertError);
      // Unique constraint on (event_id, email) — race condition
      if (insertError.code === '23505') {
        const { data: raceExisting } = await supabase
          .from('rsvps')
          .select('pass_code')
          .eq('event_id', eventId)
          .eq('email', email.toLowerCase())
          .single();
        if (raceExisting) {
          return NextResponse.json({ 
            success: true, 
            passCode: raceExisting.pass_code,
            eventSlug: event.slug,
            alreadyRegistered: true 
          });
        }
      }
      return NextResponse.json({ error: 'Failed to register. Please try again.' }, { status: 500 });
    }

    // 6. Send confirmation email
    if (resend) {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.youngworld.live';
      const resendFrom = process.env.RESEND_FROM_EMAIL || 'Young World <noreply@youngworld.live>';
      const passUrl = `${siteUrl}/event/${event.slug}/pass?code=${passCode}`;
      const eventDate = new Date(event.event_date).toLocaleString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
      });

      try {
        await resend.emails.send({
          from: resendFrom,
          to: email,
          subject: `You're in! Your pass for ${event.title}`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #FDFBF7; padding: 40px 20px;">
              <div style="text-align: center; margin-bottom: 32px;">
                <img src="${siteUrl}/logo.png" alt="Young World" style="height: 40px;" />
              </div>
              <div style="background: #1E1B18; border-radius: 20px; padding: 40px; text-align: center; margin-bottom: 24px;">
                <p style="color: #C49232; font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 12px;">Your Event Pass</p>
                <h1 style="color: white; font-size: 28px; font-weight: 900; margin: 0 0 8px;">${event.title}</h1>
                <p style="color: #9CA3AF; font-size: 14px; margin: 0 0 32px;">${eventDate}</p>
                <div style="background: #C49232; border-radius: 12px; padding: 20px; display: inline-block; margin-bottom: 24px;">
                  <p style="color: white; font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 8px;">Pass Code</p>
                  <p style="color: white; font-size: 32px; font-weight: 900; font-family: monospace; letter-spacing: 4px; margin: 0;">${passCode}</p>
                </div>
                <p style="color: #6B7280; font-size: 13px; margin: 0;">Hey <strong style="color: white;">${name}</strong> — you're registered! Show this code at the door.</p>
              </div>
              ${event.location ? `<p style="color: #6B7280; font-size: 13px; text-align: center; margin: 0 0 24px;">📍 ${event.location}</p>` : ''}
              <div style="text-align: center;">
                <a href="${passUrl}" style="background: #C49232; color: white; font-size: 14px; font-weight: 700; padding: 14px 32px; border-radius: 100px; text-decoration: none; display: inline-block;">View My Pass & QR Code →</a>
              </div>
              <p style="color: #9CA3AF; font-size: 11px; text-align: center; margin-top: 32px;">Young World · <a href="${siteUrl}" style="color: #C49232;">youngworld.live</a></p>
            </div>
          `,
        });
      } catch (emailErr) {
        console.warn('Email send warning:', emailErr);
        // Don't fail the whole request if email fails
      }
    }

    return NextResponse.json({ success: true, passCode, eventSlug: event.slug });
  } catch (err: any) {
    console.error('RSVP route error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
