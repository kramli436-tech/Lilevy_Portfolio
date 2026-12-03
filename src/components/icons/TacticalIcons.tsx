interface IconProps {
  className?: string;
}

export function DownloadIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M10 3v10" />
      <path d="M5.5 9.5L10 14l4.5-4.5" />
      <path d="M3 16.5h14" />
    </svg>
  );
}

export function ExternalIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M11 3h6v6" />
      <path d="M17 3l-8 8" />
      <path d="M15 12v5H3V5h5" />
    </svg>
  );
}

export function PlayIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <polygon points="5,3 17,10 5,17" />
    </svg>
  );
}

export function PauseIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="3" width="4" height="14" />
      <rect x="12" y="3" width="4" height="14" />
    </svg>
  );
}

export function CloseIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 4l12 12" />
      <path d="M16 4L4 16" />
    </svg>
  );
}

export function ChevronLeftIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.5 4L6.5 10l6 6" />
    </svg>
  );
}

export function ChevronRightIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M7.5 4l6 6-6 6" />
    </svg>
  );
}

export function RefreshIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 10a6 6 0 1 1-1.7-4.2" />
      <path d="M16 3.5V7h-3.5" />
    </svg>
  );
}

export function AudioIcon({
  enabled,
  className = "h-4 w-4"
}: IconProps & { enabled: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <polygon points="3,7 7,7 11,4 11,16 7,13 3,13" />
      {enabled ? (
        <>
          <path d="M14 7.5v5" />
          <path d="M17 5.5v9" />
        </>
      ) : (
        <path d="M14 7l4 6M18 7l-4 6" />
      )}
    </svg>
  );
}

export function ThemeIcon({
  mode,
  className = "h-4 w-4"
}: IconProps & { mode: "dark" | "paper" }) {
  if (mode === "dark") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="square"
        aria-hidden="true"
        className={className}
      >
        <rect x="6" y="6" width="8" height="8" />
        <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.5 1.5M14.5 14.5L16 16M16 4l-1.5 1.5M5.5 14.5L4 16" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <path d="M14.5 12.8A6.2 6.2 0 0 1 7.2 5.5 6.4 6.4 0 1 0 14.5 12.8z" />
    </svg>
  );
}

export function ArrowUpIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
    >
      <path d="M10 16V4" />
      <path d="M4.5 9.5L10 4l5.5 5.5" />
    </svg>
  );
}

export function ChannelMark({
  channelId,
  className = "h-5 w-5"
}: IconProps & { channelId: string }) {
  switch (channelId) {
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.88-1.36-3.88-1.36-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.98 10.98 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.42.36.79 1.06.79 2.14v3.17c0 .31.21.67.8.55A11.5 11.5 0 0 0 12 .5z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M23 7.1a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12c0 1.67.18 3.32.5 4.9a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.32-1.58.5-3.23.5-4.9 0-1.67-.18-3.32-.5-4.9zM9.75 15.2V8.8L15.4 12l-5.65 3.2z" />
        </svg>
      );
    case "blogger":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M5 3h10a4 4 0 0 1 4 4v2h1a1 1 0 0 1 1 1v7a4 4 0 0 1-4 4H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 5v2.5h5V8H8zm0 6v2.5h8V14H8z" />
        </svg>
      );
    case "wattpad":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" className={className}>
          <path d="M3 6l3.5 12L10 9l3.5 9L17 6l4 12" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="18" height="18" />
          <circle cx="12" cy="12" r="4" />
          <rect x="16.5" y="6.5" width="1.5" height="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M16.5 3h-3v11.2a2.7 2.7 0 1 1-2.2-2.65V8.5a5.7 5.7 0 1 0 5.2 5.7V8.7a7.3 7.3 0 0 0 4.5 1.5V7.2a4.3 4.3 0 0 1-4.5-4.2z" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M14 21v-8h3l.5-3.5H14V7.3c0-1 .3-1.8 1.8-1.8H18V2.3A22 22 0 0 0 15.1 2C12.2 2 10.2 3.8 10.2 7v2.5H7v3.5h3.2V21H14z" />
        </svg>
      );
    default:
      return <ExternalIcon className={className} />;
  }
}
