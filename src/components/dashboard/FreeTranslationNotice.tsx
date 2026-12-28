import Link from "next/link";
import { EyeOff } from "lucide-react";

/** Free plan: the owner can translate everything, but guests only see the
 * menu in its original language. Shown wherever translations are made. */
export function FreeTranslationNotice({ text, cta, href }: { text: string; cta: string; href: string }) {
  return (
    <div className="mt-4 flex max-w-2xl items-start gap-3 rounded-xl border border-amber/50 bg-amber-soft/20 px-4 py-3">
      <EyeOff size={18} className="mt-0.5 shrink-0 text-amber" />
      <p className="text-sm text-ink">
        {text}{" "}
        <Link href={href} prefetch={false} className="font-semibold text-amber hover:underline">
          {cta}
        </Link>
      </p>
    </div>
  );
}
