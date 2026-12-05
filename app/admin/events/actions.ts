'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { resolveImageUrl } from '@/utils/images';

const ADMIN_EMAIL = 'admin@youngworld.life';

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function createEvent(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) {
    throw new Error('Unauthorized');
  }

  const title = formData.get('title') as string;
  const communitySlug = formData.get('community_slug') as string;
  const description = formData.get('description') as string;
  const eventDate = formData.get('event_date') as string;
  const location = formData.get('location') as string;
  const capacityRaw = formData.get('capacity') as string;
  const coverPhotoUrl = resolveImageUrl(formData.get('cover_photo_url') as string, 1600);
  const isPublished = formData.get('is_published') === 'true';

  if (!title || !communitySlug || !eventDate) {
    return { error: 'Title, community slug, and event date are required.' };
  }

  const slug = slugify(title) + '-' + Date.now().toString(36);
  const capacity = capacityRaw ? parseInt(capacityRaw, 10) : null;

  const { error } = await supabase.from('events').insert({
    slug,
    title: title.trim(),
    community_slug: communitySlug.trim(),
    description: description?.trim() || null,
    event_date: eventDate,
    location: location?.trim() || null,
    capacity: capacity && !isNaN(capacity) ? capacity : null,
    cover_photo_url: coverPhotoUrl,
    is_published: isPublished,
  });

  if (error) {
    console.error('Create event error:', error);
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  revalidatePath('/');
  return { success: true };
}

export async function updateEvent(id: string, formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) {
    throw new Error('Unauthorized');
  }

  const title = formData.get('title') as string;
  const communitySlug = formData.get('community_slug') as string;
  const description = formData.get('description') as string;
  const eventDate = formData.get('event_date') as string;
  const location = formData.get('location') as string;
  const capacityRaw = formData.get('capacity') as string;
  const coverPhotoUrl = resolveImageUrl(formData.get('cover_photo_url') as string, 1600);
  const isPublished = formData.get('is_published') === 'true';

  const capacity = capacityRaw ? parseInt(capacityRaw, 10) : null;

  const { error } = await supabase.from('events').update({
    title: title?.trim(),
    community_slug: communitySlug?.trim(),
    description: description?.trim() || null,
    event_date: eventDate,
    location: location?.trim() || null,
    capacity: capacity && !isNaN(capacity) ? capacity : null,
    cover_photo_url: coverPhotoUrl,
    is_published: isPublished,
  }).eq('id', id);

  if (error) {
    console.error('Update event error:', error);
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  revalidatePath('/');
  return { success: true };
}

export async function deleteEvent(id: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) {
    throw new Error('Unauthorized');
  }

  const { error } = await supabase.from('events').delete().eq('id', id);

  if (error) {
    console.error('Delete event error:', error);
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  return { success: true };
}

export async function togglePublishEvent(id: string, isPublished: boolean) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) {
    throw new Error('Unauthorized');
  }

  const { error } = await supabase
    .from('events')
    .update({ is_published: isPublished })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  revalidatePath('/');
  return { success: true };
}

export async function checkInAttendee(passCode: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) {
    throw new Error('Unauthorized');
  }

  // Fetch the RSVP
  const { data: rsvp, error: fetchError } = await supabase
    .from('rsvps')
    .select('*, events(title, event_date)')
    .eq('pass_code', passCode.toUpperCase().trim())
    .single();

  if (fetchError || !rsvp) {
    return { error: 'Pass code not found.' };
  }

  if (rsvp.checked_in) {
    return { 
      alreadyCheckedIn: true,
      name: rsvp.name,
      email: rsvp.email,
      eventTitle: (rsvp.events as any)?.title,
    };
  }

  const { error: updateError } = await supabase
    .from('rsvps')
    .update({ checked_in: true })
    .eq('pass_code', passCode.toUpperCase().trim());

  if (updateError) {
    return { error: updateError.message };
  }

  return {
    success: true,
    name: rsvp.name,
    email: rsvp.email,
    eventTitle: (rsvp.events as any)?.title,
  };
}

export async function toggleAttendeeCheckIn(rsvpId: string, newCheckedIn: boolean) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) {
    throw new Error('Unauthorized');
  }

  const { error } = await supabase
    .from('rsvps')
    .update({ checked_in: newCheckedIn })
    .eq('id', rsvpId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/events');
  return { success: true };
}

export async function deleteRsvp(rsvpId: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.email !== ADMIN_EMAIL) {
    throw new Error('Unauthorized');
  }

  const { error } = await supabase
    .from('rsvps')
    .delete()
    .eq('id', rsvpId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/events');
  return { success: true };
}
