import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function VantoMark({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id="vanto-mark-grad" x1="0" y1="0" x2="40" y2="40">
          <stop offset="0%" stopColor="#8ed600" />
          <stop offset="55%" stopColor="#bfff00" />
          <stop offset="100%" stopColor="#e2ff6b" />
        </linearGradient>
      </defs>
      <path
        d="M5.5 7.5h7.7L20 26.3l6.8-18.8h7.7L23.7 33.2a4 4 0 0 1-3.7 2.6h-.1a4 4 0 0 1-3.7-2.6L5.5 7.5Z"
        fill="url(#vanto-mark-grad)"
      />
    </svg>
  );
}

export function SendArrowIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M8 13V3" />
      <path d="M3.5 7.5 8 3l4.5 4.5" />
    </svg>
  );
}

export function ReceiveArrowIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M8 3v10" />
      <path d="M3.5 8.5 8 13l4.5-4.5" />
    </svg>
  );
}

export function SparkIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M8 2 9.6 6.4 14 8l-4.4 1.6L8 14l-1.6-4.4L2 8l4.4-1.6L8 2Z" />
    </svg>
  );
}

export function ClockIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v3.2l2 1.2" />
    </svg>
  );
}

export function ChevronDownIcon({
  className = "h-4 w-4",
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M3 8h10" />
      <path d="m9 4 4 4-4 4" />
    </svg>
  );
}

export function CloseIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="m4 4 8 8" />
      <path d="m12 4-8 8" />
    </svg>
  );
}

export function CopyIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <rect x="5" y="5" width="8.5" height="8.5" rx="1.6" />
      <path d="M11 5V3.4A1.4 1.4 0 0 0 9.6 2H3.4A1.4 1.4 0 0 0 2 3.4v6.2A1.4 1.4 0 0 0 3.4 11H5" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="m3.5 8.5 3 3 6-6.5" />
    </svg>
  );
}

export function CheckCircleIcon({
  className = "h-6 w-6",
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <radialGradient id="vc-bg" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="rgba(191,255,0,0.55)" />
          <stop offset="100%" stopColor="rgba(142,214,0,0.15)" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="14" fill="url(#vc-bg)" />
      <path
        d="m9.5 16.4 4.2 4.2L23 11.4"
        stroke="#bfff00"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LinkIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M6.5 9.5a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2L7.4 4.4" />
      <path d="M9.5 6.5a3 3 0 0 0-4.2 0l-2 2a3 3 0 0 0 4.2 4.2L8.6 11.6" />
    </svg>
  );
}

export function PlusIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M8 3v10" />
      <path d="M3 8h10" />
    </svg>
  );
}

export function AtIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="8" cy="8" r="3" />
      <path d="M11 8v1.5a2 2 0 0 0 3 0V8a6 6 0 1 0-2.5 4.9" />
    </svg>
  );
}

export function PencilEmoji({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id="penc-y" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="#ffd14a" />
          <stop offset="100%" stopColor="#ff9a28" />
        </linearGradient>
      </defs>
      <path
        d="M21.5 4.9 27 10.4l-14 14-5.6.6.6-5.6 13.5-14.5Z"
        fill="url(#penc-y)"
        stroke="#3a2a08"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="m19 7.4 5.6 5.6" stroke="#3a2a08" strokeWidth="1.2" />
      <path
        d="m7.5 24.5 1.7 1.7-1.7 1.7H6v-1.7l1.5-1.7Z"
        fill="#2a2a2a"
      />
    </svg>
  );
}

export function MoneyWingsEmoji({
  className = "h-7 w-7",
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id="mw-bill" x1="0" y1="0" x2="0" y2="32">
          <stop offset="0%" stopColor="#a3d895" />
          <stop offset="100%" stopColor="#5fa55a" />
        </linearGradient>
      </defs>
      <path
        d="M3 10c2-3 5-3 7-2"
        fill="none"
        stroke="#dcdcdc"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M3 14c2-2 5-2 7-1"
        fill="none"
        stroke="#dcdcdc"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M29 10c-2-3-5-3-7-2"
        fill="none"
        stroke="#dcdcdc"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M29 14c-2-2-5-2-7-1"
        fill="none"
        stroke="#dcdcdc"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <rect
        x="8.5"
        y="9.5"
        width="15"
        height="13"
        rx="1.8"
        fill="url(#mw-bill)"
        stroke="#2f5e2a"
        strokeWidth="1.2"
      />
      <circle cx="16" cy="16" r="3" fill="#ffd14a" stroke="#3a2a08" strokeWidth="1" />
      <text
        x="16"
        y="17.6"
        textAnchor="middle"
        fontSize="4.5"
        fontFamily="ui-monospace, monospace"
        fontWeight="700"
        fill="#3a2a08"
      >
        $
      </text>
    </svg>
  );
}

export function CardEmoji({ className = "h-7 w-7", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id="card-grad" x1="0" y1="0" x2="32" y2="22">
          <stop offset="0%" stopColor="#fff0c0" />
          <stop offset="100%" stopColor="#e8b349" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="7"
        width="26"
        height="18"
        rx="2.6"
        fill="url(#card-grad)"
        stroke="#3a2a08"
        strokeWidth="1.2"
      />
      <rect x="3" y="11.5" width="26" height="3.5" fill="#3a2a08" />
      <rect x="6" y="18.5" width="9" height="2" rx="1" fill="#3a2a08" opacity="0.7" />
      <rect x="18" y="18.5" width="7" height="2" rx="1" fill="#3a2a08" opacity="0.5" />
    </svg>
  );
}

export function MoneyBagEmoji({
  className = "h-7 w-7",
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id="bag-grad" x1="0" y1="6" x2="0" y2="30">
          <stop offset="0%" stopColor="#9d6b2a" />
          <stop offset="100%" stopColor="#6a4517" />
        </linearGradient>
      </defs>
      <path
        d="M11 8c-1-1-1-3 0-4h10c1 1 1 3 0 4l-2 2c5 1 8 6 8 12 0 4-3 7-7 7H12c-4 0-7-3-7-7 0-6 3-11 8-12L11 8Z"
        fill="url(#bag-grad)"
        stroke="#2a1a06"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <text
        x="16"
        y="24"
        textAnchor="middle"
        fontSize="11"
        fontFamily="ui-monospace, monospace"
        fontWeight="800"
        fill="#ffd14a"
      >
        $
      </text>
    </svg>
  );
}
