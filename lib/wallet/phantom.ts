type PhantomEvent = "connect" | "disconnect" | "accountChanged";

type PhantomProvider = {
  isPhantom?: boolean;
  publicKey?: { toString(): string } | null;
  isConnected?: boolean;
  connect: (opts?: {
    onlyIfTrusted?: boolean;
  }) => Promise<{ publicKey: { toString(): string } }>;
  disconnect: () => Promise<void>;
  signMessage?: (
    message: Uint8Array,
    encoding?: "utf8",
  ) => Promise<{ signature: Uint8Array }>;
  on: (event: PhantomEvent, handler: (...args: unknown[]) => void) => void;
  off?: (event: PhantomEvent, handler: (...args: unknown[]) => void) => void;
};

type PhantomWindow = Window &
  typeof globalThis & {
    phantom?: { solana?: PhantomProvider };
    solana?: PhantomProvider;
  };

export function getPhantomProvider(): PhantomProvider | null {
  if (typeof window === "undefined") return null;
  const w = window as PhantomWindow;
  const provider = w.phantom?.solana ?? w.solana;
  if (provider?.isPhantom) return provider;
  return null;
}

export const PHANTOM_INSTALL_URL = "https://phantom.app/download";

export async function connectPhantom(): Promise<{ address: string }> {
  const provider = getPhantomProvider();
  if (!provider) {
    if (typeof window !== "undefined") {
      window.open(PHANTOM_INSTALL_URL, "_blank", "noopener,noreferrer");
    }
    throw new Error(
      "Phantom wallet not detected. Install Phantom and try again.",
    );
  }
  const { publicKey } = await provider.connect();
  return { address: publicKey.toString() };
}

export async function disconnectPhantom(): Promise<void> {
  const provider = getPhantomProvider();
  if (provider) await provider.disconnect();
}

export type { PhantomProvider };
