export function AvatarDot({ seed }: { seed: string }) {
  const visibleDigits = seed.replace(/\D/g, "").slice(-2).padStart(2, "0");

  return (
    <div className="avatar-dot numeric-ui" aria-hidden="true">
      {visibleDigits}
    </div>
  );
}
