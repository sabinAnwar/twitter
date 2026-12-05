// app/components/Header.tsx
"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-xl items-baseline justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Let&apos;s Tweet
        </Link>

        <nav className="flex items-baseline gap-5 text-sm">
          <Link href="/" className="hover:underline">
            Feed
          </Link>
          {loading ? null : user ? (
            <>
              <Link href="/profile" className="hover:underline">
                @{user.username}
              </Link>
              <button onClick={logout} className="text-neutral-500 hover:underline">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">
                Log in
              </Link>
              <Link
                href="/login?mode=register"
                className="font-medium text-accent hover:underline"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
