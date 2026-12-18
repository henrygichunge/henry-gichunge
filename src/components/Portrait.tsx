interface PortraitProps {
  src?: string;
  alt: string;
}

/** Cloudinary pictures are cropped to 16:9, keeping the subject in frame, at a size that suits the page. */
function sized(src: string): string {
  return src.replace(
    "/image/upload/f_auto,q_auto/",
    "/image/upload/f_auto,q_auto,c_fill,g_auto,ar_16:9,w_1200/",
  );
}

/** A wide 16:9 photo that fills whatever width its parent gives it. */
export default function Portrait({ src, alt }: PortraitProps) {
  return (
    // The wrapper reserves room on the right and bottom so the offset frame never overflows the screen.
    <div className="w-full pb-2 pr-2 sm:pb-3 sm:pr-3">
      <div className="relative">
        <div
          className="absolute inset-0 translate-x-2 translate-y-2 border border-gold-deep/60 sm:translate-x-3 sm:translate-y-3"
          aria-hidden="true"
        />
        <div className="relative aspect-video overflow-hidden border border-gold/40 bg-surface">
          {src ? (
            <img
              src={sized(src)}
              alt={alt}
              width={1200}
              height={675}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          ) : (
            <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="Photo placeholder">
              <circle cx="320" cy="140" r="58" className="fill-line" />
              <path d="M200 360c0-82 52-128 120-128s120 46 120 128z" className="fill-line" />
              <text x="320" y="340" textAnchor="middle" fontSize="12" letterSpacing="3" className="fill-mist">
                PHOTO PLACEHOLDER
              </text>
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}