// Which tweets the logged-in user liked or disliked, shared across the whole app.
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";

type Reaction = "like" | "dislike" | null;

type LikesContextValue = {
  likedTweetIds: string[];
  dislikedTweetIds: string[];
  toggleLike: (tweetId: string) => Promise<void>;
  toggleDislike: (tweetId: string) => Promise<void>;
};

const LikesContext = createContext<LikesContextValue | null>(null);

export function LikesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [dislikedIds, setDislikedIds] = useState<string[]>([]);

  // Load this user's likes and dislikes from the server whenever the user changes
  useEffect(() => {
    if (!user) return;

    async function loadReactions() {
      const res = await fetch("/api/likes");
      if (res.ok) {
        const data: { likedTweetIds: string[]; dislikedTweetIds: string[] } = await res.json();
        setLikedIds(data.likedTweetIds);
        setDislikedIds(data.dislikedTweetIds ?? []);
      }
    }
    loadReactions();
  }, [user]);

  // Logged out? Then nothing is liked, whatever is left in state.
  const likedTweetIds = user ? likedIds : [];
  const dislikedTweetIds = user ? dislikedIds : [];

  function reactionOf(tweetId: string): Reaction {
    if (likedTweetIds.includes(tweetId)) return "like";
    if (dislikedTweetIds.includes(tweetId)) return "dislike";
    return null;
  }

  // Put the tweet in the right list (or in none)
  function setReaction(tweetId: string, reaction: Reaction) {
    const without = (ids: string[]) => ids.filter((id) => id !== tweetId);
    setLikedIds((prev) => (reaction === "like" ? [...without(prev), tweetId] : without(prev)));
    setDislikedIds((prev) => (reaction === "dislike" ? [...without(prev), tweetId] : without(prev)));
  }

  async function toggle(tweetId: string, kind: "like" | "dislike") {
    const before = reactionOf(tweetId);

    setReaction(tweetId, before === kind ? null : kind); // 1. update the UI immediately (optimistic)
    try {
      const res = await fetch(`/api/tweets/${tweetId}/${kind}`, { method: "POST" });
      if (!res.ok) throw new Error(`${kind} failed`);

      const data: { liked: boolean; disliked: boolean } = await res.json();
      setReaction(tweetId, data.liked ? "like" : data.disliked ? "dislike" : null); // 2. trust the server
    } catch {
      setReaction(tweetId, before); // 3. something failed: roll back
    }
  }

  return (
    <LikesContext.Provider
      value={{
        likedTweetIds,
        dislikedTweetIds,
        toggleLike: (id) => toggle(id, "like"),
        toggleDislike: (id) => toggle(id, "dislike"),
      }}
    >
      {children}
    </LikesContext.Provider>
  );
}

export function useLikes(): LikesContextValue {
  const context = useContext(LikesContext);
  if (!context) {
    throw new Error("useLikes must be used inside <LikesProvider>");
  }
  return context;
}
