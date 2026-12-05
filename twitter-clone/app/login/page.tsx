"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // action is either login or register from the context
  async function submit(
    action: (username: string, password: string) => Promise<void>,
  ) {
    setError("");
    try {
      await action(username, password);
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <main className="p-4">
      <h1 className="mb-4 text-xl font-bold">Log in or register</h1>
      <form
        className="flex max-w-sm flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          submit(login);
        }}
      >
        <input
          className="border p-2"
          placeholder="Username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
        <input
          className="border p-2"
          type="password"
          placeholder="Password (min. 8 characters)"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className="flex gap-2">
          <button type="submit" className="border px-3 py-1">
            Log in
          </button>
          <button
            type="button"
            className="border px-3 py-1"
            onClick={() => submit(register)}
          >
            Register
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-red-600">
          {error}
        </p>
      )}
    </main>
  );
}
