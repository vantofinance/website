"use client";

import { PrivyProvider } from "@privy-io/react-auth";

export function Providers({ children }: { children: React.ReactNode }) {
  const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

  if (!appId) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[vanto] NEXT_PUBLIC_PRIVY_APP_ID is not set — Privy is disabled. " +
          "Add it to .env.local to enable sign-in.",
      );
    }
    return <>{children}</>;
  }

  return (
    <PrivyProvider
      appId={appId}
      config={{
        appearance: {
          theme: "dark",
          accentColor: "#bfff00",
          logo: "/assets/logo/Vanto-05.png",
          walletChainType: "solana-only",
        },
        loginMethods: ["email", "wallet", "google", "twitter"],
        embeddedWallets: {
          solana: { createOnLogin: "users-without-wallets" },
        },
      }}
    >
      {children}
    </PrivyProvider>
  );
}
