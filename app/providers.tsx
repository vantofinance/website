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
          // Explicit list avoids Privy's default showing Phantom twice (once
          // as an explicit tile, again inside `detected_solana_wallets`),
          // which triggers a duplicate-key warning in the LoginModal.
          walletList: ["detected_solana_wallets", "wallet_connect_qr_solana"],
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
