"use client";

import { useAuth } from "@/features/auth";
import { ROLE_LABELS, type RoleType } from "@/shared/constants";

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div />
      <div className="flex items-center gap-4">
        {user && (
          <>
            <span className="text-sm text-gray-600">
              {user.name} ({ROLE_LABELS[user.role as RoleType] ?? user.role})
            </span>
            <button
              onClick={logout}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              로그아웃
            </button>
          </>
        )}
      </div>
    </header>
  );
}
