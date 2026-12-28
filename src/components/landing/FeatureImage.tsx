import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { LANDING_CONFIG, type FeatureImageKey } from "@/lib/landing/config";

/** Photo of a feature, or an illustrated panel while there is no photo yet
 * (see LANDING_CONFIG.featureImages). Fixed aspect ratio, so any photo fits. */
export function FeatureImage({
  image,
  alt,
  icon: Icon,
  className = "aspect-[4/3]",
  sizes = "(min-width: 1024px) 560px, 100vw",
}: {
  image: FeatureImageKey;
  alt: string;
  icon: LucideIcon;
  className?: string;
  sizes?: string;
}) {
  const src = LANDING_CONFIG.featureImages[image];
  return (
    <div className={`relative overflow-hidden rounded-[1.5rem] shadow-xl shadow-navy/15 ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-navy via-navy to-[#1d3f73]">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-amber-soft/10 blur-2xl" />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-amber/30 bg-paper/5 text-amber">
            <Icon size={38} strokeWidth={1.6} />
          </span>
        </div>
      )}
    </div>
  );
}
