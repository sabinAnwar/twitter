"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { LikesProvider } from "@/context/LikesContext";
import { NotificationsProvider } from "@/context/NotificationsContext";

// LikesProvider and NotificationsProvider use useAuth(), so they sit INSIDE AuthProvider
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <LikesProvider>
        <NotificationsProvider>{children}</NotificationsProvider>
      </LikesProvider>
    </AuthProvider>
  );
}
