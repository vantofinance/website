"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CardEmoji,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  MoneyBagEmoji,
  MoneyWingsEmoji,
  PencilEmoji,
} from "./icons";

type Props = {
  username: string;
  onClose: () => void;
  onComplete?: () => void;
};

const TOTAL_STEPS = 5;

export function OnboardingModal({ username, onClose, onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const isLast = step === TOTAL_STEPS - 1;

  function next() {
    if (isLast) {
      onComplete?.();
      onClose();
      return;
    }
    setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
  }
  function back() {
    setStep((s) => Math.max(0, s - 1));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vanto-onboard-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        aria-label="Close onboarding"
        onClick={onClose}
        className="absolute inset-0 -z-10 bg-black/70 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-border bg-[#0b0b0b] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
        <ProgressBar step={step} total={TOTAL_STEPS} />

        <div className="px-6 pb-2 pt-6">
          <StepContent step={step} username={username} />
        </div>

        <div className="px-6 pb-5 pt-3">
          {step > 0 ? (
            <button
              onClick={back}
              className="mb-3 w-full text-center text-[14px] font-semibold text-foreground/85 hover:text-foreground"
            >
              Back
            </button>
          ) : null}

          <button
            onClick={next}
            className="brand-gradient w-full rounded-xl px-4 py-3 text-[14px] font-semibold text-black ring-1 ring-white/10 transition hover:brightness-105"
          >
            {isLast ? "Get Started" : "Next"}
          </button>

          <label className="mt-3 flex select-none items-center justify-center gap-2 text-[12.5px] text-muted">
            <input
              type="checkbox"
              checked={hide}
              onChange={(e) => setHide(e.target.checked)}
              className="h-3.5 w-3.5 appearance-none rounded-[3px] border border-border-strong bg-transparent checked:brand-gradient"
              aria-label="Don't show this again"
            />
            <span>Don&apos;t show this again</span>
          </label>
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-1.5 px-6 pt-5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-[3px] flex-1 rounded-full ${
            i <= step ? "brand-gradient" : "bg-[#1f1f1f]"
          }`}
        />
      ))}
    </div>
  );
}

function StepContent({
  step,
  username,
}: {
  step: number;
  username: string;
}) {
  switch (step) {
    case 0:
      return <StepWelcome />;
    case 1:
      return <StepUsername username={username} />;
    case 2:
      return <StepPayFriend username={username} />;
    case 3:
      return <StepTopUp />;
    case 4:
      return <StepReceive username={username} />;
    default:
      return null;
  }
}

function StepShell({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 text-center">
      <div className="mt-2">{icon}</div>
      <h2
        id="vanto-onboard-title"
        className="max-w-[24ch] text-[22px] font-semibold leading-tight tracking-tight"
      >
        {title}
      </h2>
      {subtitle ? (
        <p className="max-w-[34ch] text-[13.5px] leading-relaxed text-muted">
          {subtitle}
        </p>
      ) : null}
      {children}
    </div>
  );
}

function StepWelcome() {
  return (
    <StepShell
      icon={<CheckCircleIcon className="h-12 w-12" />}
      title="Welcome to Vanto Pay!"
      subtitle="Your non-custodial stablecoin payment account."
    />
  );
}

function StepUsername({ username }: { username: string }) {
  return (
    <StepShell
      icon={<PencilEmoji className="h-8 w-8" />}
      title={
        <>
          Your username is your <br />
          social handle
        </>
      }
      subtitle="Your payment link will use this username. It can't be changed."
    >
      <div className="mt-2 flex w-full items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2.5">
        <span className="text-muted">@</span>
        <span className="flex-1 truncate text-left text-[14px]">
          {username}
        </span>
        <span className="grid h-5 w-5 place-items-center rounded-full bg-[#1f1f1f] text-[#bfff00]">
          <CheckIcon className="h-3 w-3" />
        </span>
      </div>
    </StepShell>
  );
}

function StepPayFriend({ username }: { username: string }) {
  const full = `send money to @${username}`;
  const [typed, setTyped] = useState("");

  useEffect(() => {
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTyped(full.slice(0, i));
      if (i >= full.length) window.clearInterval(id);
    }, 55);
    return () => window.clearInterval(id);
  }, [full]);

  return (
    <StepShell
      icon={<MoneyWingsEmoji className="h-8 w-8" />}
      title={
        <>
          Pay your friend
          <br />
          <span className="caret">{typed || " "}</span>
        </>
      }
    />
  );
}

function StepTopUp() {
  return (
    <StepShell
      icon={<CardEmoji className="h-8 w-8" />}
      title={
        <>
          Top up with your favorite
          <br />
          wallet and token
        </>
      }
    />
  );
}

function StepReceive({ username }: { username: string }) {
  const link = `https://pay.vanto.finance/link/@${username}`;
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* no-op */
    }
  }

  const masked = useMemo(() => {
    if (link.length <= 26) return link;
    return `${link.slice(0, 26)}…`;
  }, [link]);

  return (
    <StepShell
      icon={<MoneyBagEmoji className="h-8 w-8" />}
      title="Start receiving money now"
      subtitle="Share your payment link to receive payments."
    >
      <div className="mt-3 w-full">
        <p className="mb-1 text-left text-[12px] text-muted">
          Your payment link
        </p>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2.5">
          <code className="block flex-1 truncate font-mono text-[12.5px] text-foreground/90">
            {masked}
          </code>
          <button
            onClick={copy}
            aria-label="Copy payment link"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-[#181818] text-foreground/80 hover:border-border-strong"
          >
            {copied ? (
              <CheckIcon className="h-3.5 w-3.5 text-[#bfff00]" />
            ) : (
              <CopyIcon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </StepShell>
  );
}
