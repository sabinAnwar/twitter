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
    "mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

  return (
    <>
      <h1 className="text-2xl font-bold">{mode === "login" ? "Log in to Let's Tweet" : "Create your account"}</h1>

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
            <span className="text-gray-500"> (at least 8 characters)</span>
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
          className="w-full rounded-full bg-accent py-2.5 font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
        >
          {submitting ? "One moment…" : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-600">
        {mode === "login" ? "No account yet? " : "Already have an account? "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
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
    <main className="mx-auto w-full max-w-sm px-6 py-12">
      <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
