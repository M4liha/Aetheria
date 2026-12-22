import { supabase } from './supabase.js';

const MAX_SIZE = { avatars: 2 * 1024 * 1024, covers: 5 * 1024 * 1024 };
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

/* Upload an image to Supabase Storage (bucket = 'avatars' or 'covers')
and return its public link. Files go in a folder named with the user's id. */

export async function uploadImage(bucket, file) {
  if (!TYPES.includes(file.type)) {
    throw { status: 422, message: 'Choose a PNG, JPEG, WebP or GIF image.', fields: {} };
  }
  if (file.size > MAX_SIZE[bucket]) {
    throw { status: 422, message: `Image too big (max ${MAX_SIZE[bucket] / 1024 / 1024} MB).`, fields: {} };
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw { status: 401, message: 'Log in first.', fields: {} };

  // A new name every time: never overwrite an old file
  const extension = file.name.split('.').pop().toLowerCase();
  const path = `${user.id}/${Date.now()}.${extension}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file);
  if (error) throw { status: 400, message: 'Upload failed: ' + error.message, fields: {} };

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}