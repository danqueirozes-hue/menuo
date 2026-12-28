import { BellRing, BookText, ChefHat, ChartColumn, Hotel, Layers, ShoppingBag, Star, Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LandingDict } from "@/lib/landing-content";
import type { FeatureImageKey } from "@/lib/landing/config";
import { FeatureImage } from "@/components/landing/FeatureImage";

const MAIN: { image: FeatureImageKey; icon: LucideIcon }[] = [
  { image: "ordering", icon: ShoppingBag },
  { image: "callStaff", icon: BellRing },
  { image: "kitchen", icon: ChefHat },
];
const MORE: { image: FeatureImageKey; icon: LucideIcon }[] = [
  { image: "glossary", icon: BookText },
  { image: "report", icon: ChartColumn },
  { image: "reviews", icon: Star },
];

function Badge({ children }: { children: string }) {
  return <span className="inline-flex rounded-full bg-amber/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy">{children}</span>;
}

/** Service plan: the same QR now links the table to the staff and the kitchen. */
export function ServiceFeatures({ dict }: { dict: LandingDict["service"] }) {
  return (
    <section id="service" className="defer-render scroll-mt-20 bg-panel py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-amber">{dict.eyebrow}</span>
          <h2 className="font-display mt-4 text-3xl text-ink sm:text-4xl">{dict.title}</h2>
          <p className="mt-4 leading-relaxed text-ink-soft">{dict.subtitle}</p>
        </div>

        <div className="mt-16 space-y-20">
          {dict.main.map((f, i) => (
            <div key={f.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className={i % 2 ? "lg:order-2" : ""}>
                <FeatureImage image={MAIN[i].image} icon={MAIN[i].icon} alt={f.imageAlt} />
              </div>
              <div>
                <Badge>{dict.badge}</Badge>
                <h3 className="font-display mt-4 text-2xl text-ink sm:text-3xl">{f.title}</h3>
                <p className="mt-4 leading-relaxed text-ink-soft">{f.text}</p>
                {f.bullets && (
                  <ul className="mt-5 space-y-2">
                    {f.bullets.map((b) => (
                      <li key={b} className="flex gap-2 text-sm text-ink">
                        <Check size={16} className="mt-0.5 shrink-0 text-green" />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 grid gap-6 md:grid-cols-3">
          {dict.more.map((f, i) => (
            <div key={f.title} className="flex flex-col rounded-2xl border border-border bg-paper p-5">
              <FeatureImage image={MORE[i].image} icon={MORE[i].icon} alt={f.imageAlt} className="aspect-[16/10]" sizes="(min-width: 768px) 360px, 100vw" />
              <div className="mt-5">
                <Badge>{dict.badge}</Badge>
              </div>
              <h3 className="font-display mt-3 text-xl text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.text}</p>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-12 max-w-2xl text-center text-xs text-ink-soft">{dict.note}</p>
      </div>
    </section>
  );
}

/** Hospitality plan: hotels and large venues. */
export function HospitalityFeatures({ dict }: { dict: LandingDict["hospitality"] }) {
  const icons: LucideIcon[] = [Layers, Hotel, ChefHat, BookText];
  return (
    <section id="hotels" className="defer-render scroll-mt-20 bg-navy py-20 text-paper sm:py-28">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-amber">{dict.eyebrow}</span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl">{dict.title}</h2>
          <p className="mt-4 leading-relaxed text-paper/70">{dict.subtitle}</p>
          <span className="mt-6 inline-flex rounded-full border border-amber/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-soft">
            {dict.badge}
          </span>
          <ul className="mt-8 space-y-6">
            {dict.items.map((item, i) => {
              const Icon = icons[i % icons.length];
              return (
                <li key={item.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper/10 text-amber">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3 className="font-display text-lg">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-paper/65">{item.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 text-sm text-amber-soft">{dict.soon}</p>
        </div>
        <div className="space-y-6">
          <FeatureImage image="hospitality" icon={Hotel} alt={dict.imageAlt} />
          <FeatureImage image="stations" icon={Layers} alt={dict.stationsAlt} className="aspect-[16/9]" />
        </div>
      </div>
    </section>
  );
}
