"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationsContext";
import AnimatedEmoji from "@/app/components/AnimatedEmoji";
import Avatar from "@/app/components/Avatar";
import ThemeToggle from "@/app/components/ThemeToggle";
import { CloseIcon, LogoutIcon, MenuIcon } from "@/app/components/Icons";

type MenuLinkProps = {
  href: string;
  label: string;
  icon: (playing: boolean) => ReactNode; // the icon animates while the link is hovered
  onClick?: () => void;
  badge?: number; // e.g. unread notifications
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

function MenuLinkView({ href, label, icon, active, onClick, badge }: MenuLinkProps & { active: boolean }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      href={href}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[16px] transition-all ${
        active
          ? "bg-accent-soft font-semibold text-accent"
          : "text-navy/70 hover:bg-page hover:text-navy"
      }`}
    >
      <span className="flex h-9 w-9 items-center justify-center">
        {icon(hovered)}
      </span>
      {label}
      {badge ? (
        <span
          className="ml-auto min-w-6 rounded-full bg-rose-500 px-1.5 py-0.5 text-center text-xs font-bold text-white"
          aria-label={`${badge} unread`}
        >
          {badge > 99 ? "99+" : badge}
        </span>
      ) : (
        // little dot on the page you are on
        active && <span className="ml-auto h-2 w-2 rounded-full bg-accent" aria-hidden />
      )}
    </Link>
  );
}

// The card itself (used on desktop and inside the phone menu)
function MenuCard({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void }) {
  const { user, loading, logout } = useAuth();
  const { unread } = useNotifications();

  return (
    <div className="flex h-full flex-col rounded-3xl border border-line bg-surface p-4 shadow-sm">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/" onClick={onNavigate} className="text-2xl font-bold tracking-tight text-accent">
            Fullstack Tweets
          </Link>
          {onClose && (
            <button onClick={onClose} aria-label="Close menu" className="rounded-xl p-2 text-navy hover:bg-surface">
              <CloseIcon width={20} height={20} />
            </button>
          )}
        </div>

        <nav className="mt-6 flex flex-col gap-1.5">
          <MenuLink
            href="/"
            label="Home"
            icon={(playing) => <AnimatedEmoji code="1f3e0" size={24} playing={playing} />}
            onClick={onNavigate}
          />
          <MenuLink
            href="/explore"
            label="Explore"
            icon={(playing) => <AnimatedEmoji code="1f525" size={24} playing={playing} />}
            onClick={onNavigate}
          />
          {user && (
            <MenuLink
              href="/notifications"
              label="Notifications"
              icon={(playing) => <AnimatedEmoji code="1f514" size={24} playing={playing} />}
              onClick={onNavigate}
              badge={unread}
            />
          )}
          <MenuLink
            href="/profile"
            label="Profile"
            icon={(playing) =>
              user ? (
                <Avatar username={user.username} size={28} playing={playing} />
              ) : (
                <AnimatedEmoji code="1f642" size={24} playing={playing} />
              )
            }
            onClick={onNavigate}
          />
        </nav>

        <Link
          href={user || loading ? "/#compose" : "/login?mode=register"}
          onClick={onNavigate}
          className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-accent py-3 font-semibold text-white transition hover:bg-accent-dark active:scale-95"
        >
          <AnimatedEmoji code="270d_fe0f" size={22} />
          Post a Tweet
        </Link>

        {/* bottom: dark mode + account */}
        <div className="mt-auto pt-6">
          <div className="mb-3 h-px bg-line" />

          {loading ? null : user ? (
            <div className="flex items-center gap-2">
              <Avatar username={user.username} size={36} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-navy">{user.username}</p>
                <p className="truncate text-xs text-muted">@{user.username}</p>
              </div>
              <ThemeToggle compact />
              <button
                onClick={() => {
                  onNavigate?.();
                  logout();
                }}
                aria-label="Log out"
                title="Log out"
                className="rounded-xl p-2 text-navy/70 transition hover:bg-red-500/10 hover:text-red-600 active:scale-90"
              >
                <LogoutIcon width={18} height={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                onClick={onNavigate}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-surface py-2 text-sm font-semibold text-navy transition hover:bg-accent-soft"
              >
                <AnimatedEmoji code="1f512" size={18} />
                Log in
              </Link>
              <ThemeToggle compact />
            </div>
          )}
          {!loading && !user && (
            <Link
              href="/login?mode=register"
              onClick={onNavigate}
              className="mt-2 block text-center text-sm font-semibold text-accent hover:underline"
            >
              Create an account
            </Link>
          )}

          {/* The emoji license (CC BY 4.0) asks for credit */}
          <p className="mt-3 px-1 text-[10px] leading-snug text-muted">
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
    </div>
  );
}

export default function SideMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop: the card floats on the left and stays in place while you scroll */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 py-5 pl-4 pr-3 md:block">
        <MenuCard />
      </aside>

      {/* Phones: small top bar + slide-in menu */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 md:hidden">
        <Link href="/" className="text-xl font-bold tracking-tight text-accent">
          Fullstack Tweets
        </Link>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="rounded-xl border border-line p-2 text-navy hover:bg-accent-soft"
        >
          <MenuIcon width={22} height={22} />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-y-0 left-0 w-76 max-w-[85vw] p-3">
            <MenuCard onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
