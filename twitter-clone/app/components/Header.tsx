// app/components/Header.tsx
// Left menu on desktop, top bar on phones.
"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Avatar from "@/app/components/Avatar";

type MenuLinkProps = { href: string; label: string };

// usePathname() is only known at request time. With cacheComponents enabled,
// Next.js wants it inside <Suspense>, so we show a plain (inactive) link first.
function MenuLink(props: MenuLinkProps) {
  return (
    <Suspense fallback={<MenuLinkView {...props} active={false} />}>
      <ActiveMenuLink {...props} />
    </Suspense>
  );
}

function ActiveMenuLink(props: MenuLinkProps) {
  const active = usePathname() === props.href;
  return <MenuLinkView {...props} active={active} />;
}

function MenuLinkView({ href, label, active }: MenuLinkProps & { active: boolean }) {
  return (
    <Link
      href={href}
      className={`rounded-full px-4 py-2 text-[17px] hover:bg-gray-200/70 ${
        active ? "font-bold" : ""
      }`}
    >
      {label}
    </Link>
  );
}

export default function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="border-b border-line bg-white md:sticky md:top-0 md:h-screen md:border-b-0 md:bg-transparent">
      <div className="flex items-center justify-between gap-2 px-3 py-2 md:h-full md:flex-col md:items-stretch md:justify-start md:py-4">
        <Link href="/" className="px-4 py-2 text-xl font-extrabold tracking-tight text-accent">
          Let&apos;s Tweet
        </Link>

        <nav className="flex items-center md:mt-4 md:flex-col md:items-start md:gap-1">
          <MenuLink href="/" label="Home" />
          {user && <MenuLink href="/profile" label="Profile" />}
        </nav>

        {user && (
          <Link
            href="/#compose"
            className="hidden rounded-full bg-accent py-3 text-center font-semibold text-white hover:bg-accent-dark md:mx-2 md:mt-5 md:block"
          >
            Post
          </Link>
        )}

        {/* Account box at the bottom of the menu */}
        <div className="md:mt-auto">
          {loading ? null : user ? (
            <div className="flex items-center gap-3 rounded-full p-2 md:hover:bg-gray-200/70">
              <Avatar username={user.username} size={36} />
              <div className="hidden min-w-0 flex-1 md:block">
                <p className="truncate text-sm font-semibold">{user.username}</p>
                <p className="truncate text-sm text-gray-500">@{user.username}</p>
              </div>
              <button
                onClick={logout}
                className="rounded-full px-3 py-1 text-sm text-gray-600 hover:bg-gray-200 hover:text-red-600"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex gap-2 md:flex-col md:px-2">
              <Link
                href="/login?mode=register"
                className="rounded-full bg-accent px-4 py-2 text-center text-sm font-semibold text-white hover:bg-accent-dark"
              >
                Sign up
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-gray-300 bg-white px-4 py-2 text-center text-sm font-semibold hover:bg-gray-50"
              >
                Log in
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
