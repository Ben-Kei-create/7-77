export type AppIconName =
  | "send"
  | "profile"
  | "refresh"
  | "back"
  | "open"
  | "reply"
  | "relay"
  | "close"
  | "posts"
  | "replies";

export function AppIcon({
  name,
  className,
}: {
  name: AppIconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className ? `icon-glyph ${className}` : "icon-glyph"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {renderPath(name)}
    </svg>
  );
}

function renderPath(name: AppIconName) {
  switch (name) {
    case "send":
      return (
        <>
          <path d="M4 12 19 5l-4 14-4.5-5.1L4 12Z" />
          <path d="M10.5 13.9 19 5" />
        </>
      );
    case "profile":
      return (
        <>
          <path d="M12 12.2a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4Z" />
          <path d="M5.5 19.2a6.6 6.6 0 0 1 13 0" />
        </>
      );
    case "refresh":
      return (
        <>
          <path d="M20 12a8 8 0 1 1-2.3-5.7" />
          <path d="M20 4.8v4.5h-4.5" />
        </>
      );
    case "back":
      return (
        <>
          <path d="M19 12H6" />
          <path d="m11 17-5-5 5-5" />
        </>
      );
    case "open":
      return (
        <>
          <path d="M8 8h8v8" />
          <path d="m8 16 8-8" />
          <path d="M6 6h5" />
          <path d="M6 6v12h12v-5" />
        </>
      );
    case "reply":
      return (
        <>
          <path d="M9 8 4 12l5 4" />
          <path d="M4 12h8.5a5.5 5.5 0 0 1 5.5 5.5V19" />
        </>
      );
    case "relay":
      return (
        <>
          <path d="M7 7h9l-2.8-2.8" />
          <path d="M17 7 14.2 4.2" />
          <path d="M17 17H8l2.8 2.8" />
          <path d="M7 17 9.8 19.8" />
        </>
      );
    case "close":
      return (
        <>
          <path d="m7 7 10 10" />
          <path d="M17 7 7 17" />
        </>
      );
    case "posts":
      return (
        <>
          <rect x="5" y="5" width="14" height="4" rx="1.2" />
          <rect x="5" y="10.2" width="14" height="4" rx="1.2" />
          <rect x="5" y="15.4" width="14" height="4" rx="1.2" />
        </>
      );
    case "replies":
      return (
        <>
          <path d="M8.5 7.5h8v6h-5.3L8 16V7.5Z" />
          <path d="M5 10.5H3.8" />
          <path d="M5 14H2.5" />
        </>
      );
  }
}
