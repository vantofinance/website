"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AtIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  CopyIcon,
  LinkIcon,
  PlusIcon,
  ReceiveArrowIcon,
  SendArrowIcon,
} from "./icons";

type Tab = "send" | "receive";

type PanelUser = {
  username: string | null;
  walletAddress: string;
};

export function PaymentPanel({
  user,
  onSignIn,
  onOpenHistory,
}: {
  user: PanelUser | null;
  onSignIn: () => void;
  onOpenHistory?: () => void;
}) {
  const [tab, setTab] = useState<Tab>("send");

  if (!user) {
    return <SignedOut onSignIn={onSignIn} />;
  }

  return (
    <section className="mx-auto w-full max-w-[640px] px-4 pb-24 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <Tabs tab={tab} onChange={setTab} />
        <button
          onClick={onOpenHistory}
          aria-label="Recent activity"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground/80 transition hover:border-border-strong hover:text-foreground"
        >
          <ClockIcon className="h-[15px] w-[15px]" />
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-surface/80 p-5 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset]">
        {tab === "send" ? <SendView /> : <ReceiveView user={user} />}
      </div>
    </section>
  );
}

function SignedOut({ onSignIn }: { onSignIn: () => void }) {
  return (
    <section className="mx-auto flex w-full max-w-[640px] flex-col items-center px-4 pb-24 pt-16 text-center">
      <h1 className="text-[34px] font-semibold leading-tight tracking-tight sm:text-[40px]">
        Get paid in stablecoins,
        <br className="hidden sm:inline" />{" "}
        <span className="brand-text">without the chain confusion.</span>
      </h1>
      <p className="mt-4 max-w-[480px] text-[14px] leading-relaxed text-muted">
        Vanto is a non-custodial payment account for freelancers and
        businesses. Get paid in USDC and USDT on Solana — share one link, we
        handle the rest.
      </p>
      <div className="mt-7 flex flex-col gap-2 sm:flex-row">
        <button
          onClick={onSignIn}
          className="brand-gradient rounded-xl px-5 py-3 text-[14px] font-semibold text-black ring-1 ring-white/10 hover:brightness-105"
        >
          Sign in with your wallet
        </button>
        <Link
          href="/waitlist"
          className="rounded-xl border border-border bg-surface-2 px-5 py-3 text-[14px] font-semibold text-foreground/90 transition hover:border-border-strong"
        >
          Join the waitlist
        </Link>
      </div>
    </section>
  );
}

function Tabs({
  tab,
  onChange,
}: {
  tab: Tab;
  onChange: (t: Tab) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1">
      <TabButton
        active={tab === "send"}
        onClick={() => onChange("send")}
        label="Send"
        icon={
          <span
            className={`grid h-5 w-5 place-items-center rounded-full ${
              tab === "send"
                ? "brand-gradient text-black"
                : "bg-[#1c1c1c] text-foreground/70"
            }`}
          >
            <SendArrowIcon className="h-3 w-3" />
          </span>
        }
      />
      <TabButton
        active={tab === "receive"}
        onClick={() => onChange("receive")}
        label="Receive"
        icon={
          <span
            className={`grid h-5 w-5 place-items-center rounded-full ${
              tab === "receive"
                ? "brand-gradient text-black"
                : "bg-[#1c1c1c] text-foreground/70"
            }`}
          >
            <ReceiveArrowIcon className="h-3 w-3" />
          </span>
        }
      />
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition ${
        active ? "bg-[#181818] text-foreground" : "text-foreground/70"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

type Token = "USDC" | "USDT";

function SendView() {
  const [amount, setAmount] = useState<string>("");
  const [to, setTo] = useState("");
  const [token, setToken] = useState<Token>("USDC");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const display = useMemo(() => (amount === "" ? "0" : amount), [amount]);

  function handleAmount(v: string) {
    const cleaned = v.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    const normalized =
      parts.length > 1 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
    setAmount(normalized);
  }

  const amountNumber = Number(amount);
  const canContinue =
    to.trim().length > 0 && Number.isFinite(amountNumber) && amountNumber > 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold tracking-tight">Send</h2>
        <button className="text-[12.5px] text-muted hover:text-foreground">
          Try multi send
        </button>
      </div>

      <div className="flex items-baseline gap-3">
        <input
          inputMode="decimal"
          value={amount}
          onChange={(e) => handleAmount(e.target.value)}
          placeholder="0"
          aria-label="Amount in USD"
          className="w-full bg-transparent text-[64px] font-semibold tracking-tight outline-none placeholder:text-foreground/85"
          style={{ caretColor: "#bfff00" }}
        />
        <TokenPicker token={token} onChange={setToken} />
      </div>
      <p className="-mt-2 text-[12px] text-muted-2/80" aria-live="polite">
        {display === "0" ? "Enter an amount" : `${display} ${token}`}
      </p>

      <div>
        <label className="mb-1 block text-[12.5px] text-muted">To</label>
        <div className="group relative flex items-center rounded-xl border border-border bg-surface-2 px-3 py-2.5 focus-within:border-[#3a3a3a]">
          <AtIcon className="mr-2 h-4 w-4 text-muted" />
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Vanto username, Twitter handle, or Solana address"
            className="w-full bg-transparent text-[14px] outline-none placeholder:text-muted"
          />
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          Vanto or Twitter username, exact email, or a Solana address —
          recipients claim by signing in.
        </p>
      </div>

      <button
        type="button"
        onClick={() => canContinue && setConfirmOpen(true)}
        disabled={!canContinue}
        className="brand-gradient mt-1 w-full rounded-xl px-4 py-3 text-[14px] font-semibold text-black ring-1 ring-white/10 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Continue
      </button>

      {confirmOpen ? (
        <SendConfirmDialog
          amount={amount}
          token={token}
          to={to.trim()}
          onClose={() => setConfirmOpen(false)}
          onConfirmed={() => {
            setAmount("");
            setTo("");
          }}
        />
      ) : null}
    </div>
  );
}

function TokenPicker({
  token,
  onChange,
}: {
  token: Token;
  onChange: (t: Token) => void;
}) {
  return (
    <div className="inline-flex shrink-0 items-center rounded-full border border-border bg-surface-2 p-0.5 text-[12.5px] font-semibold tracking-[0.04em] text-muted">
      {(["USDC", "USDT"] as Token[]).map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onChange(t)}
          className={`rounded-full px-2.5 py-1 transition ${
            token === t
              ? "brand-gradient text-black"
              : "hover:text-foreground/90"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function SendConfirmDialog({
  amount,
  token,
  to,
  onClose,
  onConfirmed,
}: {
  amount: string;
  token: Token;
  to: string;
  onClose: () => void;
  onConfirmed: () => void;
}) {
  const [stage, setStage] = useState<"review" | "sending" | "done">("review");

  async function confirm() {
    setStage("sending");
    await new Promise((r) => setTimeout(r, 1100));
    setStage("done");
    onConfirmed();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 -z-10 bg-black/70 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-border bg-[#0b0b0b] p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
        <button
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-foreground/70 hover:bg-white/5"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        {stage === "done" ? (
          <SendDone amount={amount} token={token} to={to} onClose={onClose} />
        ) : (
          <SendReview
            amount={amount}
            token={token}
            to={to}
            sending={stage === "sending"}
            onConfirm={confirm}
            onCancel={onClose}
          />
        )}
      </div>
    </div>
  );
}

function SendReview({
  amount,
  token,
  to,
  sending,
  onConfirm,
  onCancel,
}: {
  amount: string;
  token: Token;
  to: string;
  sending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      <h2 className="text-[18px] font-semibold tracking-tight">
        Confirm send
      </h2>
      <p className="mt-1 text-[13px] text-muted">
        Review the transfer before signing.
      </p>

      <div className="mt-5 space-y-2 rounded-xl border border-border bg-surface-2 px-4 py-4">
        <Row label="You send">
          <span className="font-semibold tracking-tight">
            {amount} {token}
          </span>
        </Row>
        <Row label="To">
          <span className="font-mono text-[13px] text-foreground/90">
            {to.startsWith("@") || to.includes("@")
              ? to
              : shortenAddress(to)}
          </span>
        </Row>
        <Row label="Network">
          <span>Solana</span>
        </Row>
        <Row label="Network fee">
          <span className="text-muted">~ $0.00025</span>
        </Row>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <button
          onClick={onConfirm}
          disabled={sending}
          className="brand-gradient w-full rounded-xl px-4 py-3 text-[14px] font-semibold text-black ring-1 ring-white/10 transition hover:brightness-105 disabled:opacity-70"
        >
          {sending ? "Sending…" : `Confirm & send ${amount} ${token}`}
        </button>
        <button
          onClick={onCancel}
          disabled={sending}
          className="w-full rounded-xl px-4 py-2.5 text-[13px] font-medium text-foreground/85 hover:text-foreground"
        >
          Cancel
        </button>
      </div>
      <p className="mt-3 text-center text-[11.5px] text-muted-2">
        Vanto never moves funds without your signature.
      </p>
    </>
  );
}

function SendDone({
  amount,
  token,
  to,
  onClose,
}: {
  amount: string;
  token: Token;
  to: string;
  onClose: () => void;
}) {
  return (
    <div className="text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#0e160a]">
        <CheckIcon className="h-6 w-6 text-[#bfff00]" />
      </div>
      <h2 className="mt-3 text-[18px] font-semibold tracking-tight">Sent.</h2>
      <p className="mt-1 text-[13px] text-muted">
        {amount} {token} on the way to{" "}
        <span className="text-foreground/90">
          {to.startsWith("@") || to.includes("@") ? to : shortenAddress(to)}
        </span>
        .
      </p>
      <button
        onClick={onClose}
        className="brand-gradient mt-5 w-full rounded-xl px-4 py-3 text-[14px] font-semibold text-black ring-1 ring-white/10 hover:brightness-105"
      >
        Done
      </button>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between text-[13px]">
      <span className="text-muted">{label}</span>
      <span>{children}</span>
    </div>
  );
}

function shortenAddress(addr: string): string {
  if (addr.length <= 10) return addr;
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

function ReceiveView({ user }: { user: PanelUser }) {
  const [copied, setCopied] = useState(false);

  if (!user.username) {
    return (
      <div className="text-center">
        <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#0e160a]">
          <LinkIcon className="h-4 w-4 text-[#bfff00]" />
        </div>
        <h2 className="mt-3 text-[16px] font-semibold tracking-tight">
          Claim your username to start receiving
        </h2>
        <p className="mx-auto mt-1 max-w-[40ch] text-[13px] text-muted">
          Your username powers your personal payment link. You can only set it
          once.
        </p>
        <Link
          href="/profile"
          className="brand-gradient mt-5 inline-flex w-full justify-center rounded-xl px-4 py-3 text-[14px] font-semibold text-black ring-1 ring-white/10 hover:brightness-105"
        >
          Set a username
        </Link>
      </div>
    );
  }

  const link = `https://pay.vanto.finance/link/@${user.username}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* no-op */
    }
  }

  return (
    <div className="flex flex-col">
      <div>
        <div className="mb-3 flex items-center gap-2 text-[14px] font-semibold">
          <LinkIcon className="h-4 w-4 text-muted" />
          <h2>Share your personal link</h2>
        </div>
        <p className="text-[13px] leading-relaxed text-muted">
          Anyone can pay you by opening this link. You receive in your
          preferred token and chain.
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2.5">
          <code className="block flex-1 truncate font-mono text-[13px] text-foreground/90">
            {link}
          </code>
          <button
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[#181818] px-2.5 py-1.5 text-[12px] font-medium text-foreground/85 hover:border-border-strong"
          >
            <CopyIcon className="h-3.5 w-3.5" />
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <Link
          href="/profile"
          className="mt-4 block w-full rounded-xl border border-border bg-surface-2 px-4 py-3 text-center text-[14px] font-semibold text-foreground/90 hover:border-border-strong"
        >
          Share &amp; settings
        </Link>
      </div>

      <hr className="my-6 border-border" />

      <div>
        <div className="mb-3 flex items-center gap-2 text-[14px] font-semibold">
          <PlusIcon className="h-4 w-4 text-muted" />
          <h2>Create new payment link</h2>
        </div>
        <p className="text-[13px] leading-relaxed text-muted">
          Create a one-off payment request. You choose amount, token, and
          chain. No account required to pay.
        </p>

        <button className="mt-4 w-full rounded-xl border border-border bg-surface-2 px-4 py-3 text-[14px] font-semibold text-foreground/90 hover:border-border-strong">
          Create new payment link
        </button>
      </div>
    </div>
  );
}
