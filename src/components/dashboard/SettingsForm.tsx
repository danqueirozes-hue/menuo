"use client";

import { useState } from "react";
import Image from "next/image";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { resizeImageForUpload } from "@/lib/resize-image";
import type { DashboardDict } from "@/lib/dashboard-content";

type Restaurant = {
  name: string;
  address: string | null;
  city: string | null;
  country: string | null;
  currency: string;
  accentColor: string;
  logoUrl: string | null;
  googleReviewUrl?: string | null;
};

export function SettingsForm({
  restaurantId,
  restaurant,
  dict,
  review = null,
}: {
  restaurantId: string;
  restaurant: Restaurant;
  dict: DashboardDict["settings"];
  /** E8: shown when the plan includes the Google review invite. */
  review?: { label: string; hint: string; invalid: string } | null;
}) {
  const [form, setForm] = useState({
    name: restaurant.name,
    address: restaurant.address ?? "",
    city: restaurant.city ?? "",
    country: restaurant.country ?? "",
    currency: restaurant.currency,
    accentColor: restaurant.accentColor,
    logoUrl: restaurant.logoUrl ?? "",
  });
  const [reviewUrl, setReviewUrl] = useState(restaurant.googleReviewUrl ?? "");
  const [reviewError, setReviewError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const resized = await resizeImageForUpload(file);
    const formData = new FormData();
    formData.append("file", resized);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (res.ok) update("logoUrl", data.url);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = reviewUrl.trim();
    if (review && url && !/^https:\/\/\S+$/.test(url)) {
      setReviewError(true);
      return;
    }
    setReviewError(false);
    setSaving(true);
    const res = await fetch(`/api/restaurants/${restaurantId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(review ? { ...form, googleReviewUrl: url } : form),
    });
    setSaving(false);
    setSaved(res.ok);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
      <div>
        <Label>{dict.name}</Label>
        <Input value={form.name} onChange={(e) => update("name", e.target.value)} />
      </div>

      <div>
        <Label>{dict.logo}</Label>
        <div className="flex items-center gap-4">
          {form.logoUrl && (
            <Image src={form.logoUrl} alt={dict.logo} width={56} height={56} className="h-14 w-14 rounded-md object-cover" />
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogoChange} className="text-sm" />
        </div>
        {uploading && <p className="mt-1 text-xs text-ink-soft">{dict.uploading}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>{dict.address}</Label>
          <Input value={form.address} onChange={(e) => update("address", e.target.value)} />
        </div>
        <div>
          <Label>{dict.city}</Label>
          <Input value={form.city} onChange={(e) => update("city", e.target.value)} />
        </div>
        <div>
          <Label>{dict.country}</Label>
          <Input value={form.country} onChange={(e) => update("country", e.target.value)} />
        </div>
        <div>
          <Label>{dict.currency}</Label>
          <Input
            value={form.currency}
            maxLength={3}
            onChange={(e) => update("currency", e.target.value.toUpperCase())}
            placeholder="EUR"
          />
        </div>
      </div>

      <div>
        <Label>{dict.accent}</Label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={form.accentColor}
            onChange={(e) => update("accentColor", e.target.value)}
            className="h-10 w-14 cursor-pointer rounded border border-border bg-panel"
          />
          <span className="text-sm text-ink-soft">{form.accentColor}</span>
        </div>
      </div>

      {review && (
        <div>
          <Label>{review.label}</Label>
          <Input
            type="url"
            value={reviewUrl}
            placeholder="https://g.page/r/…/review"
            onChange={(e) => {
              setReviewUrl(e.target.value);
              setSaved(false);
            }}
          />
          <p className="mt-1 text-xs text-ink-soft">{review.hint}</p>
          {reviewError && <p className="mt-1 text-xs text-red-700">{review.invalid}</p>}
        </div>
      )}

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={saving}>
          {saving ? dict.saving : dict.save}
        </Button>
        {saved && <span className="text-sm text-green">{dict.saved}</span>}
      </div>
    </form>
  );
}
