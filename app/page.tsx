import { getCurrentUser } from "@/lib/auth/server";
import { HomeView } from "./HomeView";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const autoOpenLogin = params.signin === "1";
  const user = await getCurrentUser();

  return (
    <HomeView
      autoOpenLogin={autoOpenLogin}
      user={
        user
          ? {
              id: user.id,
              walletAddress: user.walletAddress,
              username: user.username,
              email: user.email,
            }
          : null
      }
    />
  );
}
