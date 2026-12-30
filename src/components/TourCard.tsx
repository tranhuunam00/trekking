import Image from "next/image";
import Link from "next/link";
import { distance, metres, vnd, type Tour } from "@/lib/tours";
import { Difficulty } from "./Difficulty";

export function TourCard({ tour: t }: { tour: Tour }) {
  const km = distance(t);
  return (
    <article className="card relative flex flex-col overflow-hidden rounded-2xl bg-white">
      <div className="finder aspect-[8/5] overflow-hidden bg-ink">
        <Image src={`/tours/${t.slug}.webp`} alt="" fill sizes="(min-width:1024px) 390px, (min-width:640px) 50vw, 100vw" className="object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep/70 to-transparent" />
        {t.peak && <p className="display absolute bottom-6 left-6 text-3xl text-white tabular-nums">{metres(t.peak)}</p>}
        {t.tag && <p className="absolute right-6 top-6 rounded-full bg-white px-3 py-1 text-sm font-semibold">{t.tag}</p>}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="display text-xl">
          <Link href={`/tours/${t.slug}`} className="after:absolute after:inset-0 after:z-10">
            {t.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">
          {[t.area, t.durationLabel, km && `${km}km`].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-3 flex-1 text-[0.97rem]">{t.summary}</p>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4">
          <Difficulty value={t.difficulty} />
          <p className="text-right">
            {t.oldPrice && <s className="mr-2 text-sm text-muted">{vnd(t.oldPrice)}</s>}
            <span className="display text-xl tabular-nums">{vnd(t.price)}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
