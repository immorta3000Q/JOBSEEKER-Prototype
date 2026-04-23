import { createClient } from '@/utils/supabase/server';
import { db } from './db';

export async function getCurrentUser() {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  // Fetch the full user details from our public.users table
  const fullUser = await db.getUserById(user.id);
  
  if (!fullUser) {
    // If they aren't in the public table yet, we can return a basic object
    return {
      id: user.id,
      name: user.user_metadata?.name || 'User',
      email: user.email!,
      role: user.user_metadata?.role || 'seeker'
    };
  }

  return fullUser;
}
