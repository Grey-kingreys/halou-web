const sizes = {
  thumb: "size-16 rounded-control object-cover",
  full: "h-auto w-full max-w-form rounded-card",
} as const;

type MissionImageProps = {
  src: string | null;
  /** Describes the picture for screen readers. */
  alt: string;
  size: keyof typeof sizes;
};

/** Picture of a mission, or a plain placeholder when it has none yet. */
export function MissionImage({ src, alt, size }: MissionImageProps) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label="Pas encore d’image"
        className={`flex shrink-0 items-center justify-center border border-dashed border-border-control text-hint text-muted ${
          size === "thumb" ? "size-16 rounded-control" : "h-16 w-full max-w-form rounded-card"
        }`}
      >
        Pas d’image
      </div>
    );
  }
  return (
    // The picture comes from the API or from the user's own file: Next's optimizer does not apply.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={`shrink-0 ${sizes[size]}`} />
  );
}
