"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b px-4 py-3">
      <Link href="/" className="font-bold">
        Twitter Clone
      </Link>
      <nav className="flex items-center gap-4">
        {loading ? null : user ? (
          <>
            <Link href="/profile">@{user.username}</Link>
            <button onClick={logout} className="underline">
              Log out
            </button>
          </>
        ) : (
          <Link href="/login" className="underline">
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}
