// app/providers.tsx
"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { LikesProvider } from "@/context/LikesContext";

// LikesProvider uses useAuth(), so it has to sit INSIDE AuthProvider
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <LikesProvider>{children}</LikesProvider>
    </AuthProvider>
  );
}
