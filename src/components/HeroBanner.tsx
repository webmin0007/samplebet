'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { bannerSlides } from '@/data/banners';

export function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const next = useCallback(() => setCurrent((value) => (value + 1) % bannerSlides.length), []);
  const prev = useCallback(() => setCurrent((value) => (value - 1 + bannerSlides.length) % bannerSlides.length), []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(next, 6000);
    return () => window.clearInterval(timer);
  }, [next, paused]);

  const slide = bannerSlides[current];
  return (
    <section onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="group relative min-h-[255px] overflow-hidden rounded-2xl border border-primary/25 bg-[#116340] shadow-[0_24px_60px_rgba(18,100,60,.2)] sm:min-h-[310px]">
      <div className={clsx('absolute inset-0 bg-gradient-to-br transition-colors duration-700', slide.gradient)} />
      <Image src="/assets/sports-arena.svg" alt="Illustrated LOTUS777 sports arena" fill priority className="object-cover object-[64%_center] opacity-75 mix-blend-screen" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#075f3b] via-[#075f3b]/88 to-transparent" />
      <div className="relative z-10 flex min-h-[255px] max-w-xl flex-col justify-center p-6 sm:min-h-[310px] sm:p-9">
        <p className="mb-3 flex items-center gap-2 text-[10px] font-black uppercase tracking-[.18em] text-primary"><Sparkles className="h-3.5 w-3.5" />LOTUS777 spotlight</p>
        <h1 className="max-w-md text-3xl font-black leading-[1.02] tracking-[-.04em] text-white sm:text-5xl">{slide.title}</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-emerald-50/85 sm:text-[15px]">{slide.subtitle}</p>
        <Link href={current === 2 ? '/casino' : '/sports/cricket'} className="mt-6 flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-black text-primary shadow-[0_10px_22px_rgba(0,0,0,.18)] transition hover:-translate-y-0.5 hover:bg-emerald-50">{slide.cta}<ArrowUpRight className="h-4 w-4" /></Link>
      </div>
      <div className="absolute bottom-4 right-4 z-10 hidden items-center gap-2 sm:flex"><button onClick={prev} className="grid h-8 w-8 place-items-center rounded-lg border border-white/35 bg-white/10 text-white transition hover:bg-white/20" aria-label="Previous slide"><ChevronLeft className="h-4 w-4" /></button><button onClick={next} className="grid h-8 w-8 place-items-center rounded-lg border border-white/35 bg-white/10 text-white transition hover:bg-white/20" aria-label="Next slide"><ChevronRight className="h-4 w-4" /></button></div>
      <div className="absolute bottom-4 left-6 z-10 flex gap-1.5 sm:left-9">{bannerSlides.map((item, index) => <button key={item.id} onClick={() => setCurrent(index)} aria-label={`Show banner ${index + 1}`} className={clsx('h-1.5 rounded-full transition-all', current === index ? 'w-8 bg-primary' : 'w-1.5 bg-white/35 hover:bg-white/70')} />)}</div>
    </section>
  );
}
