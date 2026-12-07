"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";

type NotificationsContextValue = {
  unread: number;
  setUnread: (count: number) => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

// No WebSockets: the badge just asks the server again every 30 seconds
const POLL_MS = 30_000;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;

    async function loadUnread() {
      const res = await fetch("/api/notifications?count=1");
      if (res.ok) {
        const data: { unread: number } = await res.json();
        setUnread(data.unread);
      }
    }

    loadUnread();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") loadUnread(); // not while the tab is hidden
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [user]);

  // Logged out → no badge (no setState in the effect, so React stays happy)
  const value = { unread: user ? unread : 0, setUnread };

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error("useNotifications must be used inside <NotificationsProvider>");
  }
  return context;
}
