import { APP_NAME } from "@/config/app";

/** Official mark (the microphone of the logo, on its own white square) next to the app name. */
export function BrandLogo() {
  return (
    <div className="flex items-center gap-3">
      {/* Static file of the official logo: Next's image optimizer is not needed for a 32px mark. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/koumakaan-mark.png"
        alt=""
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-control"
      />
      <span className="text-heading font-bold text-text">{APP_NAME}</span>
    </div>
  );
}

/** Full official logo, always on white so it reads in light and dark. */
export function BrandLogoFull({ className }: { className?: string }) {
  return (
    <div className={`rounded-card bg-white p-4 ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/koumakaan-logo-wide.png"
        alt={APP_NAME}
        width={905}
        height={430}
        className="h-auto w-full"
      />
    </div>
  );
}
