"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Check, Copy, Download, RefreshCw, Printer, Languages, Gift } from "lucide-react";
import type { DashboardDict } from "@/lib/dashboard-content";
import { drawQrCard, canvasToPngBlob } from "@/lib/qr-card";
import { TranslationProgress } from "@/components/dashboard/TranslationProgress";
import { useTranslationRunner } from "@/components/dashboard/useTranslationRunner";
import { PlanLock } from "@/components/dashboard/PlanLock";

export function PublishPanel({
  menuId,
  isPublished,
  canPublish,
  paid,
  translationLockedTitle,
  pdfLockedTitle,
  upgradeHref,
  overLimitTitle,
  planDict,
  qrSvg,
  eligibleForTrial,
  billingHref,
  autopublish,
  publicUrl,
  qrDataUrl,
  restaurantName,
  defaultLanguage,
  dict,
  languageOptions,
}: {
  menuId: string;
  isPublished: boolean;
  /** False only when the menu is past the plan's limits. */
  canPublish: boolean;
  /** On a paid plan (or trial); false = Free. */
  paid: boolean;
  /** Set when the plan lacks the feature ("Disponível a partir do plano …"). */
  translationLockedTitle: string | null;
  pdfLockedTitle: string | null;
  upgradeHref: string;
  /** Shown instead of "Publicar" when the menu is past the plan's limits. */
  overLimitTitle: string;
  planDict: DashboardDict["plan"];
  qrSvg: string | null;
  /** First-time customer: Stripe adds the 14-day free trial. */
  eligibleForTrial: boolean;
  /** Plan picker, coming back here with ?autopublish=1 after checkout. */
  billingHref: string;
  /** Back from checkout: publish as soon as the subscription shows up. */
  autopublish: boolean;
  publicUrl: string;
  qrDataUrl: string | null;
  restaurantName: string;
  defaultLanguage: string;
  dict: DashboardDict["publish"];
  languageOptions: { code: string; label: string }[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [refreshed, setRefreshed] = useState(false);
  const [pdfLang, setPdfLang] = useState(defaultLanguage);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const { translating, percent, snag, run: runTranslationBatches } = useTranslationRunner(menuId);
  const [gaveUp, setGaveUp] = useState(false);
  const confirming = autopublish && !isPublished && !paid && !gaveUp;
  const autoStarted = useRef(false);
  const cardCanvasRef = useRef<HTMLCanvasElement>(null);
  const [cardReady, setCardReady] = useState(false);
  const slugName = restaurantName.toLowerCase().replace(/\s+/g, "-");

  useEffect(() => {
    if (!qrDataUrl || !cardCanvasRef.current) return;
    setCardReady(false);
    drawQrCard(cardCanvasRef.current, { restaurantName, qrDataUrl, defaultLanguage })
      .then(() => setCardReady(true))
      .catch(() => setCardReady(false));
  }, [qrDataUrl, restaurantName, defaultLanguage]);

  async function downloadCard() {
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const blob = await canvasToPngBlob(canvas);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${restaurantName.toLowerCase().replace(/\s+/g, "-")}-menuo-table-card.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function togglePublish(publish: boolean) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ menuId, publish }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "SUBSCRIPTION_REQUIRED" || data.code === "plan_limit") {
          goToBilling();
          return;
        }
        // API errors are English-only.
        setError(dict.genericError);
        return;
      }
      if (publish && isPublished) {
        setRefreshed(true);
        setTimeout(() => setRefreshed(false), 3000);
      }
      router.refresh();
      if (publish && data.pendingTranslations > 0) runTranslationBatches(data.pendingTranslations);
    } catch {
      setError(dict.genericError);
    } finally {
      setLoading(false);
    }
  }

  // Always through the plan page, so the 14-day free trial reminder shows.
  function goToBilling() {
    router.push(billingHref);
  }

  // Back from Stripe: the webhook may take a few seconds to activate the
  // paid plan, so refresh until it does, then publish once (translated).
  useEffect(() => {
    if (!autopublish || isPublished || autoStarted.current) return;
    if (paid) {
      // Deferred out of the effect body; the ref guards a second run.
      const start = setTimeout(() => {
        if (autoStarted.current) return;
        autoStarted.current = true;
        void togglePublish(true);
      }, 0);
      return () => clearTimeout(start);
    }
    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      if (tries > 12) {
        clearInterval(timer);
        setGaveUp(true);
        return;
      }
      router.refresh();
    }, 2500);
    return () => clearInterval(timer);
    // togglePublish is recreated every render; the ref guards repeats.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autopublish, paid, isPublished]);

  async function copyLink() {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function downloadPdf() {
    setDownloadingPdf(true);
    setPdfError(null);
    try {
      const res = await fetch(`/api/menu-pdf?menuId=${menuId}&lang=${pdfLang}`);
      if (!res.ok) throw new Error("PDF request failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${restaurantName.toLowerCase().replace(/\s+/g, "-")}-menu-${pdfLang}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setPdfError(dict.pdfError);
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <div className="max-w-xl">
      {!isPublished ? (
        <div className="rounded-xl border border-border bg-panel p-6">
          {confirming ? (
            <p className="text-sm text-ink-soft">{dict.confirming}</p>
          ) : !canPublish ? (
            <PlanLock title={overLimitTitle} cta={planDict.upgrade} href={upgradeHref} compact />
          ) : !paid ? (
            // Free: publish now in the original language, or start a trial.
            <div>
              <p className="text-sm text-ink-soft">{planDict.freePublishNote}</p>
              <Button variant="amber" className="mt-5" onClick={() => togglePublish(true)} disabled={loading}>
                {loading ? dict.publishing : dict.publishCta}
              </Button>
              <div className="mt-6 flex items-start gap-3 border-t border-border pt-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber text-navy">
                  <Gift size={20} />
                </span>
                <div>
                  <p className="font-display text-lg text-ink">{planDict.trialUpsellTitle}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {eligibleForTrial ? dict.trialBody : planDict.trialUpsellBody}
                  </p>
                  <Button variant="outline" className="mt-4" onClick={goToBilling}>
                    {eligibleForTrial ? dict.trialCta : planDict.trialUpsellCta}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-ink-soft">{dict.draftNote}</p>
              <Button variant="amber" className="mt-5" onClick={() => togglePublish(true)} disabled={loading}>
                {loading ? dict.publishing : dict.publishCta}
              </Button>
            </>
          )}
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-2 rounded-full bg-green/10 px-4 py-2 text-sm text-green w-fit">
            <Check size={16} /> {dict.isLive}
          </div>

          {qrDataUrl && (
            <div className="flex flex-col items-center rounded-xl border border-border bg-panel p-8">
              <canvas
                ref={cardCanvasRef}
                className="w-64 rounded-lg shadow-md"
                aria-label={dict.cardAria.replace("{name}", restaurantName)}
              />
              <p className="mt-4 text-xs text-ink-soft">
                {dict.cardNote}
              </p>
              <button
                onClick={downloadCard}
                disabled={!cardReady}
                className="mt-3 inline-flex items-center gap-2 text-sm text-amber hover:underline disabled:opacity-50"
              >
                <Download size={16} /> {dict.downloadCard}
              </button>
              <div className="mt-2 flex flex-wrap justify-center gap-4">
                <a href={qrDataUrl} download={`${slugName}-qr.png`} className="inline-flex items-center gap-2 text-sm text-amber hover:underline">
                  <Download size={16} /> {planDict.qrPng}
                </a>
                {qrSvg && (
                  <a
                    href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`}
                    download={`${slugName}-qr.svg`}
                    className="inline-flex items-center gap-2 text-sm text-amber hover:underline"
                  >
                    <Download size={16} /> {planDict.qrSvg}
                  </a>
                )}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs uppercase tracking-wide text-ink-soft">{dict.publicLink}</p>
            <div className="mt-2 flex items-center gap-2">
              <code className="flex-1 truncate rounded-md border border-border bg-paper px-3 py-2 text-sm text-ink">
                {publicUrl}
              </code>
              <button
                onClick={copyLink}
                className="rounded-md border border-border p-2 text-ink-soft hover:border-amber hover:text-amber"
                aria-label={dict.copyLink}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="flex items-center gap-2 text-sm font-medium text-ink">
              <Languages size={16} /> {dict.translationsTitle}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              {dict.translationsHint}
            </p>
            <div className="mt-4">
              {percent !== null ? (
                <TranslationProgress percent={percent} label={dict.progress} />
              ) : (
                <Button variant="outline" onClick={() => togglePublish(true)} disabled={loading || translating}>
                  <RefreshCw size={16} /> {loading ? dict.updating : dict.updateTranslations}
                </Button>
              )}
            </div>
            {refreshed && !translating && <p className="mt-2 text-sm text-green">{dict.translationsUpdated}</p>}
            {snag && <p className="mt-2 text-sm text-red-600">{dict.translateSnag}</p>}
            {translationLockedTitle && (
              <div className="mt-4">
                <PlanLock title={translationLockedTitle} body={planDict.translationLocked} cta={planDict.upgrade} href={upgradeHref} compact />
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-panel p-5">
            <p className="flex items-center gap-2 text-sm font-medium text-ink">
              <Printer size={16} /> {dict.printTitle}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              {dict.printHint}
            </p>
            {pdfLockedTitle ? (
              <div className="mt-4">
                <PlanLock title={pdfLockedTitle} body={planDict.pdfLocked} cta={planDict.upgrade} href={upgradeHref} compact />
              </div>
            ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <select
                value={pdfLang}
                onChange={(e) => setPdfLang(e.target.value)}
                className="rounded-md border border-border bg-panel px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
              >
                {languageOptions.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
              <Button variant="outline" onClick={downloadPdf} disabled={downloadingPdf}>
                <Download size={16} /> {downloadingPdf ? dict.generating : dict.downloadPdf}
              </Button>
            </div>
            )}
            {pdfError && <p className="mt-2 text-sm text-red-600">{pdfError}</p>}
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button variant="outline" onClick={() => togglePublish(false)} disabled={loading || translating}>
            {loading ? dict.unpublishing : dict.unpublish}
          </Button>
        </div>
      )}
    </div>
  );
}
