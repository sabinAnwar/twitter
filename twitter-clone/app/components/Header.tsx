// app/components/Header.tsx
"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Avatar from "@/app/components/Avatar";
import { HomeIcon, LogoIcon, LogoutIcon, UserIcon } from "@/app/components/Icons";

type NavLinkProps = { href: string; label: string; icon: React.ReactNode };

// usePathname() is only known at request time. With cacheComponents enabled,
// Next.js wants it inside <Suspense>, so we show a plain (inactive) link first.
function NavLink(props: NavLinkProps) {
  return (
    <Suspense fallback={<NavLinkView {...props} active={false} />}>
      <ActiveNavLink {...props} />
    </Suspense>
  );
}

function ActiveNavLink(props: NavLinkProps) {
  const active = usePathname() === props.href;
  return <NavLinkView {...props} active={active} />;
}

function NavLinkView({ href, label, icon, active }: NavLinkProps & { active: boolean }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition ${
        active
          ? "bg-brand-soft text-brand"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

export default function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-brand">
          <LogoIcon className="h-8 w-8" />
          <span className="text-xl font-bold tracking-tight">Let&apos;s Tweet</span>
        </Link>

        <nav className="flex items-center gap-1">
          <NavLink href="/" label="Home" icon={<HomeIcon className="h-5 w-5" />} />
          {user && (
            <NavLink
              href="/profile"
              label="Profile"
              icon={<UserIcon className="h-5 w-5" />}
            />
          )}
        </nav>

        <div className="flex min-w-35 items-center justify-end gap-2">
          {loading ? (
            <div className="skeleton h-9 w-28 rounded-full" />
          ) : user ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition hover:bg-slate-100"
              >
                <Avatar username={user.username} size="sm" />
                <span className="hidden text-sm font-semibold md:inline">
                  @{user.username}
                </span>
              </Link>
              <button
                onClick={logout}
                title="Log out"
                className="rounded-full p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <LogoutIcon className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                href="/login?mode=register"
                className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
