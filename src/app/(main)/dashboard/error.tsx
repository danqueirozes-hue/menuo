"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

// Dashboard error screen. The usual cause is the database occasionally taking
// too long to open a connection (Prisma Postgres, measured Dec 2026: a retry a
// moment later goes through), so it offers a retry instead of the bare
// "This page couldn't load". The
// dashboard follows the menu's language, which isn't known here, so the
// message comes in the dashboard's four languages.
const TEXT = [
  { lang: "it", title: "La pagina non si è caricata", body: "Il server ha impiegato troppo tempo. Riprova tra un attimo." },
  { lang: "pt", title: "A página não carregou", body: "O servidor demorou demasiado. Tente de novo dentro de momentos." },
  { lang: "es", title: "La página no se ha cargado", body: "El servidor ha tardado demasiado. Inténtalo de nuevo en un momento." },
  { lang: "en", title: "This page didn't load", body: "The server took too long. Please try again in a moment." },
];

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  function retry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div className="mx-auto max-w-md px-6 py-20 text-center">
      <div className="space-y-5">
        {TEXT.map((t) => (
          <div key={t.lang} lang={t.lang}>
            <p className="font-display text-xl text-ink">{t.title}</p>
            <p className="mt-1 text-sm text-ink-soft">{t.body}</p>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={retry}
        disabled={pending}
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 text-sm font-medium text-navy hover:bg-amber-soft disabled:opacity-60"
      >
        <RefreshCw size={16} className={pending ? "animate-spin" : ""} /> Riprova · Tentar de novo · Try again
      </button>
      {error.digest && <p className="mt-10 font-mono text-xs text-ink-soft">{error.digest}</p>}
    </div>
  );
}
