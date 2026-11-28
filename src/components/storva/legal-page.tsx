import { Eyebrow } from "./brand";
import { Reveal } from "./reveal";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Terms / Privacy pages in the home page design (rendered with landing.css). */
export function LegalPage({ eyebrow, title, intro, sections }: { eyebrow: string; title: string; intro: string; sections: [string, string][] }) {
  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-hero px-5 pb-14 pt-16 sm:pb-20 sm:pt-24">
          <div className="absolute inset-0 bg-grid mask-fade-b" aria-hidden />
          <div className="relative mx-auto max-w-3xl text-center">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="mt-4 text-[2.4rem] font-bold leading-[1.05] sm:text-6xl">{title}</h1>
            <p className="mx-auto mt-5 max-w-xl text-[17px] text-muted-foreground">{intro}</p>
          </div>
        </section>
        <section className="px-5 pb-20 sm:pb-28">
          <div className="mx-auto grid max-w-3xl gap-4">
            {sections.map(([h, p]) => (
              <Reveal key={h} className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
                <h2 className="text-xl font-semibold sm:text-2xl">{h}</h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">{p}</p>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
