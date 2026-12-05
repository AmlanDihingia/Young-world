'use server';

import { createClient } from '@/utils/supabase/server';
import { Resend } from 'resend';
import { slugify, normalizeSlug } from '@/utils/slug';
import { resolveImageUrl } from '@/utils/images';

const ADMIN_EMAIL = 'admin@youngworld.life';
const RESEND_FROM = process.env.RESEND_FROM_EMAIL || 'Young World <noreply@youngworld.live>';
const RESEND_ALERTS_FROM = process.env.RESEND_FROM_EMAIL || 'Young World Alerts <noreply@youngworld.live>';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.youngworld.live';
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/**
 * Step 1: Send a 6-digit OTP to the organizer's email
 */
export async function sendEventOtpAction({
  email,
  eventTitle,
  organizerName,
}: {
  email: string;
  eventTitle: string;
  organizerName: string;
}) {
  try {
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { error: 'Please provide a valid email address.' };
    }

    const supabase = await createClient();

    // Generate random 6-digit code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

    // Invalidate prior unused OTPs for this email to prevent collisions
    await supabase
      .from('event_otps')
      .update({ used: true })
      .eq('email', cleanEmail)
      .eq('used', false);

    // Insert new OTP
    const { error: insertError } = await supabase.from('event_otps').insert({
      email: cleanEmail,
      otp,
      expires_at: expiresAt,
      used: false,
    });

    if (insertError) {
      console.error('Error inserting OTP:', insertError);
      return { error: 'Failed to generate verification code. Please try again.' };
    }

    // Send email via Resend
    if (resend) {
      try {
        const { data, error: sendError } = await resend.emails.send({
          from: RESEND_FROM,
          to: cleanEmail,
          subject: `${otp} is your Young World verification code`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #FDFBF7; padding: 40px 24px; color: #1E1B18; border-radius: 16px;">
              <div style="text-align: center; margin-bottom: 28px;">
                <img src="${SITE_URL}/logo.png" alt="Young World" style="height: 38px; display: inline-block;" />
              </div>
              <div style="background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 16px; padding: 36px 28px; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                <p style="color: #C49232; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 12px;">Event Verification</p>
                <h1 style="font-size: 22px; font-weight: 800; color: #1E1B18; margin: 0 0 12px;">Verify your email</h1>
                <p style="font-size: 14px; color: #6B7280; margin: 0 0 28px; line-height: 1.5;">
                  Hey ${organizerName || 'there'}, use the code below to verify your email and submit your event <strong>"${eventTitle}"</strong> to Young World.
                </p>

                <div style="background: #FAF8F5; border: 2px dashed #C49232; border-radius: 12px; padding: 18px 24px; display: inline-block; margin-bottom: 24px;">
                  <span style="font-size: 34px; font-weight: 900; letter-spacing: 8px; color: #1E1B18; font-family: monospace;">${otp}</span>
                </div>

                <p style="font-size: 12px; color: #9CA3AF; margin: 0;">
                  This code expires in 10 minutes. If you did not request this, you can safely ignore this email.
                </p>
              </div>
              <p style="text-align: center; font-size: 12px; color: #9CA3AF; margin-top: 24px;">
                Young World · A global network of communities
              </p>
            </div>
          `,
        });

        if (sendError) {
          console.error('Resend delivery error:', sendError);
          console.log(`\n========================================\n🔑 [DEV OTP CODE FOR ${cleanEmail}]: ${otp}\n========================================\n`);
          
          // If in local development and Resend fails (e.g. unverified domain on resend.com), provide devOtp so local testing isn't blocked
          if (process.env.NODE_ENV !== 'production') {
            return {
              success: true,
              devOtp: otp,
              warning: `Resend: ${sendError.message}`,
            };
          }
          return { error: `Email delivery failed: ${sendError.message}. Please verify your domain in Resend.` };
        }
      } catch (emailErr: any) {
        console.error('Failed to send OTP email:', emailErr);
        console.log(`\n========================================\n🔑 [DEV OTP CODE FOR ${cleanEmail}]: ${otp}\n========================================\n`);
        if (process.env.NODE_ENV !== 'production') {
          return { success: true, devOtp: otp, warning: emailErr.message };
        }
        return { error: 'Failed to deliver verification code. Please check your email and try again.' };
      }
    } else {
      console.warn('Resend not configured, OTP is:', otp);
      return { success: true, devOtp: otp };
    }

    return { success: true };
  } catch (err: any) {
    console.error('sendEventOtpAction error:', err);
    return { error: err.message || 'Something went wrong.' };
  }
}

/**
 * Step 2: Verify the OTP and Create the Event in Pending Review state
 */
export async function verifyOtpAndCreateEventAction({
  email,
  otp,
  title,
  communitySlug,
  eventDate,
  location,
  capacity,
  coverPhotoUrl,
  description,
  organizerName,
}: {
  email: string;
  otp: string;
  title: string;
  communitySlug: string;
  eventDate: string;
  location?: string;
  capacity?: number | null;
  coverPhotoUrl?: string;
  description?: string;
  organizerName: string;
}) {
  try {
    const cleanEmail = email.toLowerCase().trim();
    const cleanOtp = otp.trim();

    if (!cleanEmail || !cleanOtp) {
      return { error: 'Email and verification code are required.' };
    }

    if (!title || !communitySlug || !eventDate || !organizerName) {
      return { error: 'Please fill in all required event details.' };
    }

    const supabase = await createClient();

    // 1. Verify OTP
    const nowIso = new Date().toISOString();
    const { data: validOtp, error: otpError } = await supabase
      .from('event_otps')
      .select('id, expires_at, used')
      .eq('email', cleanEmail)
      .eq('otp', cleanOtp)
      .eq('used', false)
      .gte('expires_at', nowIso)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (otpError || !validOtp) {
      return { error: 'Invalid or expired verification code. Please request a new one.' };
    }

    // 2. Mark OTP as used
    await supabase
      .from('event_otps')
      .update({ used: true })
      .eq('id', validOtp.id);

    // 3. Generate unique slug
    const baseSlug = slugify(title);
    const shortHash = Date.now().toString(36).slice(-4) + Math.random().toString(36).substring(2, 5);
    const slug = `${baseSlug}-${shortHash}`;

    // 4. Insert Event as draft (Admin Approval required; omit .select() so anon insert doesn't require SELECT RLS on unpublished rows)
    const { error: insertError } = await supabase
      .from('events')
      .insert({
        slug,
        title: title.trim(),
        community_slug: communitySlug.trim(),
        description: description?.trim() || null,
        event_date: eventDate,
        location: location?.trim() || null,
        capacity: capacity && capacity > 0 ? capacity : null,
        cover_photo_url: resolveImageUrl(coverPhotoUrl, 1600),
        organizer_name: organizerName.trim(),
        organizer_email: cleanEmail,
        is_published: false, // Requires Admin Approval
        is_verified: true,
      });

    if (insertError) {
      console.error('Event insert error:', insertError);
      return { error: insertError.message || 'Failed to submit event. Please try again.' };
    }

    // 5. Send notification email to admin & organizer via Resend
    if (resend) {
      const formattedDate = new Date(eventDate).toLocaleString('en-US', {
        dateStyle: 'full',
        timeStyle: 'short',
      });

      // Admin alert
      try {
        await resend.emails.send({
          from: RESEND_ALERTS_FROM,
          to: ADMIN_EMAIL,
          subject: `🔔 New Event Pending Approval: "${title}"`,
          html: `
            <div style="font-family: sans-serif; padding: 24px; color: #1e293b; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
              <h2 style="color: #C49232; margin-top: 0;">New Event Submitted For Review</h2>
              <p>A new event has been submitted and email-verified:</p>
              <ul style="line-height: 1.8;">
                <li><strong>Title:</strong> ${title}</li>
                <li><strong>Community:</strong> ${communitySlug}</li>
                <li><strong>Date:</strong> ${formattedDate}</li>
                <li><strong>Location:</strong> ${location || 'N/A'}</li>
                <li><strong>Organizer:</strong> ${organizerName} (${cleanEmail})</li>
              </ul>
              <div style="margin-top: 24px;">
                <a href="${SITE_URL}/admin/events" style="background: #C49232; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                  Review & Publish in Admin Dashboard →
                </a>
              </div>
            </div>
          `,
        });
      } catch (adminEmailErr) {
        console.warn('Failed to alert admin via email:', adminEmailErr);
      }

      // Organizer confirmation
      try {
        await resend.emails.send({
          from: RESEND_FROM,
          to: cleanEmail,
          subject: `We've received your event submission: "${title}"`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #FDFBF7; padding: 40px 24px; color: #1E1B18;">
              <div style="background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 16px; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                <p style="color: #C49232; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin: 0 0 10px;">Event Submitted</p>
                <h1 style="font-size: 24px; font-weight: 800; color: #1E1B18; margin: 0 0 16px;">We got your event!</h1>
                <p style="font-size: 15px; color: #4B5563; line-height: 1.6; margin: 0 0 20px;">
                  Hey <strong>${organizerName}</strong>, thank you for submitting <strong>"${title}"</strong>.
                </p>
                <div style="background: #FAF8F5; border-left: 4px solid #C49232; padding: 14px 18px; margin-bottom: 24px; border-radius: 4px;">
                  <p style="margin: 0; font-size: 14px; color: #6B7280;">
                    Your event has been verified and is currently <strong>in review</strong> by the Young World team. Once approved, it will go live for community members to RSVP!
                  </p>
                </div>
                <p style="font-size: 13px; color: #9CA3AF; margin: 0;">
                  Have questions? Simply reply to this email.
                </p>
              </div>
            </div>
          `,
        });
      } catch (userEmailErr) {
        console.warn('Failed to send user confirmation email:', userEmailErr);
      }
    }

    return { success: true, slug, eventTitle: title };
  } catch (err: any) {
    console.error('verifyOtpAndCreateEventAction error:', err);
    return { error: err.message || 'Server error occurred during verification.' };
  }
}

/**
 * Step 3: Quick Register a Community from the Drawer without leaving the Event draft
 */
export async function quickRegisterCommunityAction(formData: FormData) {
  try {
    const communityName = (formData.get('community_name') as string)?.trim();
    const city = (formData.get('city') as string)?.trim();
    const country = (formData.get('country') as string)?.trim();
    const category = (formData.get('category') as string)?.trim();
    const instagram = (formData.get('instagram') as string)?.trim();
    const contactEmail = (formData.get('contact_email') as string)?.trim();

    if (!communityName || !city || !country) {
      return { error: 'Community name, city, and country are required.' };
    }

    const slug = normalizeSlug(communityName);
    const supabase = await createClient();

    // Store in community_join_requests table as a record
    const { error: reqError } = await supabase.from('community_join_requests').insert({
      community_name: communityName,
      community_slug: slug,
      full_name: communityName,
      email: contactEmail || 'organizer@community.unregistered',
      whatsapp_number: instagram || 'N/A',
      city,
      country,
      reason: `Quick-registered community from Event Creation (${category || 'Community'})`,
    });

    if (reqError) {
      console.warn('Join request insert error (non-fatal):', reqError);
    }

    // Alert admin if Resend is configured
    if (resend && contactEmail) {
      try {
        await resend.emails.send({
          from: RESEND_FROM,
          to: ADMIN_EMAIL,
          subject: `✨ New Community Listed via Event Creator: "${communityName}" (${city}, ${country})`,
          html: `
            <div style="font-family: sans-serif; padding: 20px;">
              <h2>New Community Listed</h2>
              <p><strong>Name:</strong> ${communityName}</p>
              <p><strong>Location:</strong> ${city}, ${country}</p>
              <p><strong>Category:</strong> ${category || 'General'}</p>
              <p><strong>Instagram/Link:</strong> ${instagram || 'None'}</p>
              <p><strong>Contact:</strong> ${contactEmail}</p>
            </div>
          `,
        });
      } catch (err) {
        console.warn('Admin notification error:', err);
      }
    }

    return {
      success: true,
      community: {
        name: communityName,
        slug,
        city,
        country,
        category: category || 'General',
      },
    };
  } catch (err: any) {
    console.error('quickRegisterCommunityAction error:', err);
    return { error: err.message || 'Failed to list community.' };
  }
}
