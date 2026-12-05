// app/login/page.tsx
"use client";

import { Suspense, useState, type SubmitEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type Mode = "login" | "register";

function LoginForm() {
  const { login, register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // /login?mode=register opens the sign-up form directly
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

  const inputClass =
    "mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 focus:border-ink focus:outline-none";

  return (
    <>
      <h1 className="text-2xl font-bold">{mode === "login" ? "Log in" : "Sign up"}</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block text-sm">
          Username
          <input
            autoComplete="username"
            required
            minLength={mode === "register" ? 3 : undefined}
            maxLength={20}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-sm">
          Password
          {mode === "register" && (
            <span className="text-neutral-500"> (at least 8 characters)</span>
          )}
          <input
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
          className="rounded-sm bg-ink px-5 py-2 font-medium text-white hover:bg-black disabled:opacity-40"
        >
          {submitting ? "One moment…" : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-8 text-sm text-neutral-600">
        {mode === "login" ? "No account yet? " : "Already have an account? "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
          className="text-accent underline"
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
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <Suspense fallback={<p className="text-neutral-500">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
