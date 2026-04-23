import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ProfileForm from "./ProfileForm";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>
      
      <div className="bg-white shadow rounded-lg p-6 border border-gray-200">
        <h2 className="text-xl font-semibold mb-6">Personal Information</h2>
        
        <div className="mb-6 pb-6 border-b border-gray-200">
          <p className="text-sm text-gray-500 font-medium">Email Address (Cannot be changed)</p>
          <p className="mt-1 text-gray-900">{user.email}</p>
        </div>

        <div className="mb-6 pb-6 border-b border-gray-200">
          <p className="text-sm text-gray-500 font-medium">Account Type</p>
          <p className="mt-1 text-gray-900 capitalize">{user.role}</p>
        </div>

        <ProfileForm initialName={user.name} />
      </div>
    </div>
  );
}
