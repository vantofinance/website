import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/server";
import { ProfileView } from "./ProfileView";

export const metadata: Metadata = {
  title: "Profile — Vanto",
  description: "Manage your Vanto username and contact email.",
};

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/?signin=1");
  }
  return (
    <ProfileView
      user={{
        id: user.id,
        walletAddress: user.walletAddress,
        walletProvider: user.walletProvider,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      }}
    />
  );
}
