"use client";

import { Suspense, useState, type SubmitEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type Mode = "login" | "register";

// /login?mode=register opens the sign-up form directly.
// The key gives a fresh form when the URL changes (e.g. "Sign up" in the menu).
function LoginFormFromUrl() {
  const searchParams = useSearchParams();
  const initialMode: Mode = searchParams.get("mode") === "register" ? "register" : "login";
  return <LoginForm key={initialMode} initialMode={initialMode} />;
}

function LoginForm({ initialMode }: { initialMode: Mode }) {
  const { login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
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

  const inputClass =
    "w-full rounded-xl border border-line bg-white px-4 py-3.5 text-navy placeholder:text-muted/80 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15";

  function switchTo(next: Mode) {
    setMode(next);
    setError("");
  }

  const tabClass = (tab: Mode) =>
    `flex-1 border-b-2 pb-3 text-lg font-semibold transition-colors ${
      mode === tab
        ? "border-accent text-navy"
        : "border-transparent text-accent hover:text-accent-dark"
    }`;

  return (
    <>
      <h1 className="text-center text-4xl font-bold tracking-tight text-navy">Let&apos;s Tweet</h1>

      {/* Log in | Sign up tabs, like the sample design */}
      <div role="tablist" className="mt-8 flex border-b border-line">
        <button type="button" role="tab" aria-selected={mode === "login"} onClick={() => switchTo("login")} className={tabClass("login")}>
          Log in
        </button>
        <button type="button" role="tab" aria-selected={mode === "register"} onClick={() => switchTo("register")} className={tabClass("register")}>
          Sign up
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="sr-only">Username</span>
          <input
            placeholder="Username"
            autoComplete="username"
            required
            minLength={mode === "register" ? 3 : undefined}
            maxLength={20}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="sr-only">Password</span>
          <input
            placeholder={mode === "register" ? "Password (at least 8 characters)" : "Password"}
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={mode === "register" ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-accent py-3.5 text-lg font-semibold text-white shadow-lg shadow-accent/20 hover:bg-accent-dark disabled:opacity-50"
        >
          {submitting ? "One moment…" : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-8 flex items-center justify-between text-muted">
        {mode === "login" ? "Don’t have an account?" : "Already have an account?"}
        <button
          type="button"
          onClick={() => switchTo(mode === "login" ? "register" : "login")}
          className="font-semibold text-accent hover:underline"
        >
          {mode === "login" ? "Sign up" : "Log in"}
        </button>
      </p>
    </>
  );
}

export default function LoginPage() {
  // useSearchParams needs a Suspense boundary around it
  return (
    <main className="mx-auto w-full max-w-md pt-12 sm:pt-20">
      <div className="card px-6 py-10 sm:px-10">
        <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
          <LoginFormFromUrl />
        </Suspense>
      </div>
    </main>
  );
}
