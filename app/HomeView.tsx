"use client";

import { useEffect, useState } from "react";
import { AnnouncementBanner } from "./components/AnnouncementBanner";
import { Header } from "./components/Header";
import { LoginMenu } from "./components/LoginMenu";
import { OnboardingModal } from "./components/OnboardingModal";
import { PaymentPanel } from "./components/PaymentPanel";

export type ClientUser = {
  id: string;
  walletAddress: string;
  username: string | null;
  email: string | null;
};

const ONBOARDING_DISMISS_KEY = "vanto.onboarding.dismissed";

export function HomeView({
  user,
  autoOpenLogin,
}: {
  user: ClientUser | null;
  autoOpenLogin: boolean;
}) {
  const [loginOpen, setLoginOpen] = useState(autoOpenLogin);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!user) return;
    if (user.username) return;
    const dismissed = window.localStorage.getItem(ONBOARDING_DISMISS_KEY);
    if (dismissed === "1") return;
    // localStorage is only readable on the client after mount; opening the
    // modal here is the synchronization with that external store.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOnboardingOpen(true);
  }, [user]);

  return (
    <main className="flex min-h-screen flex-col">
      <AnnouncementBanner />
      <Header
        user={user}
        balanceUsd={user ? 20.0 : 0}
        onSignIn={() => setLoginOpen(true)}
      />
      <PaymentPanel user={user} onSignIn={() => setLoginOpen(true)} />

      {loginOpen ? (
        <LoginMenu open onClose={() => setLoginOpen(false)} />
      ) : null}

      {onboardingOpen && user ? (
        <OnboardingModal
          username={user.username ?? "your-handle"}
          onClose={() => {
            try {
              window.localStorage.setItem(ONBOARDING_DISMISS_KEY, "1");
            } catch {
              /* ignore */
            }
            setOnboardingOpen(false);
          }}
        />
      ) : null}
    </main>
  );
}
