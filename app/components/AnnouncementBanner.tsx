"use client";

import { useState } from "react";
import { ArrowRightIcon, CloseIcon } from "./icons";

const MESSAGES = [
  "Send and receive private payments with Vanto Pay — devnet. Pay anyone by email, X username, or Vanto username.",
  "USDC and USDT on Solana — no chain confusion, no manual confirmation.",
  "Built for freelancers and businesses. Your keys, your funds, always non-custodial.",
];

export function AnnouncementBanner() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  const items = [...MESSAGES, ...MESSAGES];

  return (
    <div className="relative w-full overflow-hidden border-b border-[#1e2a08]">
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(90deg, rgba(40,72,4,1) 0%, rgba(14,22,6,1) 18%, rgba(8,12,4,1) 50%, rgba(14,22,6,1) 82%, rgba(40,72,4,1) 100%)",
        }}
      />
      <div className="flex h-9 items-center px-4">
        <div className="flex min-w-0 flex-1 items-center overflow-hidden">
          <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap text-[12.5px] text-[#dcf3a8]">
            {items.map((m, i) => (
              <span key={i} className="flex items-center gap-2">
                <span>{m}</span>
                <span className="text-[#dcf3a8]/60">·</span>
                <a
                  href="#"
                  className="inline-flex items-center gap-1 font-medium text-[#bfff00] underline-offset-4 hover:underline"
                >
                  Contact us on Telegram
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </a>
              </span>
            ))}
          </div>
        </div>
        <button
          aria-label="Dismiss"
          onClick={() => setOpen(false)}
          className="ml-3 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#dcf3a8]/80 hover:bg-white/10 hover:text-white"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
