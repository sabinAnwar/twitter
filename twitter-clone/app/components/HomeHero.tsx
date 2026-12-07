// The big "Welcome to Fullstack Tweets!" banner from the sample design.
"use client";

import { useAuth } from "@/context/AuthContext";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

export default function HomeHero() {
  const { user } = useAuth();

  return (
    <section className="px-2 pb-10 pt-6 text-center sm:pt-8">
      {/* "Girl and Laptop" by Musa Adanur on LottieFiles (Lottie Simple License) */}
      <div className="mx-auto mb-2 aspect-square w-64 rounded-full bg-accent-soft sm:w-80">
        <DotLottieReact
          src="/animations/girl-and-laptop.lottie"
          loop
          autoplay
          aria-label="Animated girl working on her laptop"
        />
      </div>
      <h1 className="text-4xl font-bold tracking-tight text-navy sm:text-5xl">
        {user ? `Welcome back, ${user.username}!` : "Welcome to Fullstack Tweets!"}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-muted">
        Share your thoughts. Explore trending tweets. Connect with the world.
      </p>
    </section>
  );
}
