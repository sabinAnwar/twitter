// app/login/page.tsx
"use client";

import { Suspense, useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LogoIcon } from "@/app/components/Icons";

type Mode = "login" | "register";

function LoginForm() {
  const { login, register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // /login?mode=register opens the "Sign up" tab directly
  const [mode, setMode] = useState<Mode>(
    searchParams.get("mode") === "register" ? "register" : "login",
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await (mode === "login" ? login : register)(username, password);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  const tabClass = (tab: Mode) =>
    `flex-1 rounded-full py-2 text-sm font-semibold transition ${
      mode === tab ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
    }`;

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200/70 bg-white p-8 shadow-xl shadow-slate-200/50">
      <div className="mb-6 text-center">
        <LogoIcon className="mx-auto h-12 w-12 text-brand" />
        <h1 className="mt-3 text-2xl font-bold tracking-tight">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {mode === "login"
            ? "Log in to see what's happening."
            : "Join Let's Tweet in a few seconds."}
        </p>
      </div>

      <div className="mb-6 flex rounded-full bg-slate-100 p-1">
        <button type="button" className={tabClass("login")} onClick={() => setMode("login")}>
          Log in
        </button>
        <button type="button" className={tabClass("register")} onClick={() => setMode("register")}>
          Sign up
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Username</span>
          <input
            autoComplete="username"
            required
            minLength={mode === "register" ? 3 : undefined}
            maxLength={20}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
            placeholder="yourname"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Password</span>
          <input
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={mode === "register" ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
            placeholder={mode === "register" ? "At least 8 characters" : "••••••••"}
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand py-3 font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/" className="text-brand hover:underline">
          ← Back to the feed
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  // useSearchParams needs a Suspense boundary around it
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="skeleton h-130 w-full max-w-md rounded-3xl" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
