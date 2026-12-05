// Layer 1: the client guard. proxy.ts (layer 2) protects the first page load,
// this guard handles logging out while you are already on the page.
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait until loading is over, otherwise logged-in users get bounced too
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) return <p className="p-4">Loading…</p>;

  return (
    <main className="p-4">
      <h1 className="text-xl font-bold">@{user.username}</h1>
      <p>Only logged-in users get to see this page.</p>
    </main>
  );
}
