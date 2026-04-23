"use client";

import { logout } from '@/app/login/actions';

export default function LogoutButton() {
  return (
    <button
      onClick={() => logout()}
      className="text-gray-500 hover:text-red-600 px-3 py-2 text-sm font-medium transition-colors"
    >
      Log out
    </button>
  );
}
