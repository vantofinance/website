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
        // Only list methods that are actually enabled in your Privy
        // dashboard (Authentication → Login methods). Listing a method that
        // isn't enabled (e.g. Google, Twitter) makes Privy reject clicks with
        // "Login with X not allowed" and can also surface duplicate-key
        // warnings inside the LoginModal. Re-add entries here after enabling
        // them in the dashboard.
        loginMethods: ["email", "wallet"],
        embeddedWallets: {
          solana: { createOnLogin: "users-without-wallets" },
        },
      }}
    >
      {children}
    </PrivyProvider>
  );
}
