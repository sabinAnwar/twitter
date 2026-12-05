// The menu on the left: just Home, Profile and a Post button, with your
// account at the bottom. On phones it becomes a top bar with a slide-in menu.
"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AnimatedEmoji from "@/app/components/AnimatedEmoji";
import Avatar from "@/app/components/Avatar";
import ThemeToggle from "@/app/components/ThemeToggle";
import { CloseIcon, MenuIcon } from "@/app/components/Icons";

type MenuLinkProps = {
  href: string;
  label: string;
  icon: (playing: boolean) => ReactNode; // the icon animates while the link is hovered
  onClick?: () => void;
};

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

function MenuLinkView({ href, label, icon, active, onClick }: MenuLinkProps & { active: boolean }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={href}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[17px] transition-colors ${
        active ? "bg-surface font-semibold text-navy shadow-sm ring-1 ring-line" : "text-navy/80 hover:bg-surface/70"
      }`}
    >
      {icon(hovered)}
      {label}
    </Link>
  );
}

function MenuContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, loading, logout } = useAuth();

  return (
    <div className="flex h-full flex-col">
      <Link href="/" onClick={onNavigate} className="hidden px-3 py-2 text-2xl font-bold tracking-tight text-accent md:block">
        Let&apos;s Tweet
      </Link>

      <nav className="mt-2 flex flex-col gap-1 md:mt-6">
        <MenuLink
          href="/"
          label="Home"
          icon={(playing) => <AnimatedEmoji code="1f3e0" size={30} playing={playing} />}
          onClick={onNavigate}
        />
        <MenuLink
          href="/explore"
          label="Explore"
          icon={(playing) => <AnimatedEmoji code="1f525" size={30} playing={playing} />}
          onClick={onNavigate}
        />
        <MenuLink
          href="/profile"
          label="Profile"
          icon={(playing) =>
            user ? (
              <Avatar username={user.username} size={30} playing={playing} />
            ) : (
              <AnimatedEmoji code="1f642" size={30} playing={playing} />
            )
          }
          onClick={onNavigate}
        />
      </nav>

      <Link
        href={user || loading ? "/#compose" : "/login?mode=register"}
        onClick={onNavigate}
        className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-accent py-3 font-semibold text-white shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:bg-accent-dark"
      >
        <AnimatedEmoji code="270d_fe0f" size={24} />
        Post a Tweet
      </Link>

      {/* Account box at the bottom */}
      <div className="mt-8 md:mt-auto">
        <div className="mb-3">
          <ThemeToggle />
        </div>
        {loading ? null : user ? (
          <div className="flex items-center gap-3 rounded-2xl bg-surface p-2.5 shadow-sm ring-1 ring-line">
            <Avatar username={user.username} size={40} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-navy">{user.username}</p>
              <p className="truncate text-xs text-muted">@{user.username}</p>
            </div>
            <button
              onClick={() => {
                onNavigate?.();
                logout();
              }}
              className="rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-red-500/10 hover:text-red-600"
            >
              Log out
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              href="/login"
              onClick={onNavigate}
              className="flex items-center justify-center gap-2 rounded-2xl bg-surface py-2.5 text-sm font-semibold text-navy shadow-sm ring-1 ring-line hover:bg-accent-soft"
            >
              <AnimatedEmoji code="1f512" size={20} />
              Log in
            </Link>
            <Link
              href="/login?mode=register"
              onClick={onNavigate}
              className="rounded-2xl py-2 text-center text-sm font-semibold text-accent hover:underline"
            >
              Create an account
            </Link>
          </div>
        )}

        {/* The emoji license (CC BY 4.0) asks for credit */}
        <p className="mt-4 px-1 text-[11px] leading-snug text-muted">
          Animated emoji by{" "}
          <a
            href="https://googlefonts.github.io/noto-emoji-animation/"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-accent"
          >
            Google Noto
          </a>{" "}
          (CC BY 4.0)
        </p>
      </div>
    </div>
  );
}

export default function SideMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop: fixed column on the left */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 px-4 py-6 md:block">
        <MenuContent />
      </aside>

      {/* Phones: small top bar + slide-in menu */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface/90 px-4 backdrop-blur md:hidden">
        <Link href="/" className="text-xl font-bold tracking-tight text-accent">
          Let&apos;s Tweet
        </Link>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="rounded-lg border border-line p-2 text-navy hover:bg-accent-soft"
        >
          <MenuIcon width={22} height={22} />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-page px-4 py-4 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <span className="px-3 text-xl font-bold tracking-tight text-accent">Let&apos;s Tweet</span>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-2 text-navy hover:bg-surface"
              >
                <CloseIcon width={22} height={22} />
              </button>
            </div>
            <MenuContent onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
