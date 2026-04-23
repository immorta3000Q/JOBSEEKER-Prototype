"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function updateProfile(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: "Not logged in" };

  const name = formData.get("name") as string;
  // If we had a resumeUrl column in users, we'd update it here.
  // Wait, in our schema, resumeUrl is on Applications! 
  // Let's just update the name for now on the profile.
  
  if (!name || name.trim() === "") {
    return { error: "Name cannot be empty" };
  }

  const updatedUser = await db.updateUser(user.id, { name });

  if (!updatedUser) {
    return { error: "Failed to update profile" };
  }

  revalidatePath("/", "layout");
  return { success: true };
}
