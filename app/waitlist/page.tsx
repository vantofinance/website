import type { Metadata } from "next";
import { WaitlistView } from "./WaitlistView";

export const metadata: Metadata = {
  title: "Join the Vanto waitlist",
  description:
    "Get paid in USDC and USDT on Solana. No chain confusion, no manual confirmation. Join the Vanto waitlist for early access.",
};

export default function WaitlistPage() {
  return <WaitlistView />;
}
