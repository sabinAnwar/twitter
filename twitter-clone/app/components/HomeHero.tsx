// The big "Welcome to Let's Tweet!" banner from the sample design.
"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import CodingGirl from "@/app/components/CodingGirl";

export default function HomeHero() {
  const { user, loading } = useAuth();

  // Logged in → jump to the tweet box. Logged out → create an account first.
  const href = user ? "#compose" : "/login?mode=register";

  return (
    <section className="px-2 pb-10 pt-6 text-center sm:pt-8">
      <CodingGirl className="mx-auto mb-2 w-64 sm:w-80" />
      <h1 className="text-4xl font-bold tracking-tight text-navy sm:text-5xl">
        {user ? `Welcome back, ${user.username}!` : "Welcome to Let’s Tweet!"}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-muted">
        Share your thoughts. Explore trending tweets. Connect with the world.
      </p>
      <Link
        href={href}
        aria-disabled={loading}
        className="mt-8 inline-block w-full max-w-xs rounded-xl bg-accent px-8 py-3.5 text-lg font-semibold text-white shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:bg-accent-dark sm:w-auto"
      >
        Start Tweeting
      </Link>
    </section>
  );
}
