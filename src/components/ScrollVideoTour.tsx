"use client";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ease } from "./Reveal";

/**
 * Scroll-driven clinic tour.
 *
 * The video is never "played": scroll position maps to video.currentTime, so
 * scrolling down walks forward through the clinic and scrolling up rewinds.
 * The WebM is encoded with a keyframe every 3 frames (-g 3) so seeking in
 * either direction is cheap and smooth.
 */

type Chapter = {
  id: string;
  label: string;
  /** Video time (s) that should be on screen when this chapter is centered. */
  time: number;
  side: "left" | "right";
};

const chapters: Chapter[] = [
  { id: "recepcao", label: "Recepção", time: 0, side: "left" },
  { id: "espaco", label: "O espaço", time: 3.5, side: "right" },
  { id: "tratamentos", label: "Tratamentos", time: 5.7, side: "left" },
  { id: "tecnologia", label: "Tecnologia", time: 7.9, side: "right" },
  { id: "conforto", label: "Conforto", time: 11.7, side: "left" },
];

const SOURCES = {
  desktop: "/video/clinica.webm",
  mobile: "/video/clinica-mobile.webm",
  fallback: "/video/clinica.mp4",
};

/** Piecewise-linear map from scroll progress (0..1) to video time. */
function progressToTime(p: number) {
  const seg = 1 / (chapters.length - 1);
  const i = Math.min(Math.floor(p / seg), chapters.length - 2);
  const local = (p - i * seg) / seg;
  return chapters[i].time + (chapters[i + 1].time - chapters[i].time) * local;
}

export default function ScrollVideoTour() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loadPct, setLoadPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const barWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.round(p * (chapters.length - 1)));
  });

  // Download the whole video into memory first: seeking a blob URL never
  // waits on network range requests, which is what makes rewinding feel instant.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const canWebm = video.canPlayType('video/webm; codecs="vp9"') !== "";
    const small = window.matchMedia("(max-width: 767px)").matches;
    const src = canWebm ? (small ? SOURCES.mobile : SOURCES.desktop) : SOURCES.fallback;

    let objectUrl: string | null = null;
    let cancelled = false;
    const markReady = () => setReady(true);
    video.addEventListener("loadeddata", markReady);

    (async () => {
      try {
        const res = await fetch(src);
        const total = Number(res.headers.get("content-length")) || 0;
        const reader = res.body!.getReader();
        const chunks: Uint8Array[] = [];
        let received = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.length;
          if (total) setLoadPct(Math.round((received / total) * 100));
        }
        if (cancelled) return;
        objectUrl = URL.createObjectURL(
          new Blob(chunks as unknown as BlobPart[], { type: canWebm ? "video/webm" : "video/mp4" }),
        );
        video.src = objectUrl;
      } catch {
        video.src = src; // streaming fallback
      }
      video.load();
    })();

    return () => {
      cancelled = true;
      video.removeEventListener("loadeddata", markReady);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  // Scrub loop: ease the video's time toward the scroll target every frame.
  useEffect(() => {
    if (!ready) return;
    const video = videoRef.current!;
    let current = progressToTime(scrollYProgress.get());
    let raf = 0;
    const tick = () => {
      const target = Math.min(progressToTime(scrollYProgress.get()), video.duration - 0.05);
      current += (target - current) * 0.18;
      if (!video.seeking && Math.abs(video.currentTime - current) > 0.02) {
        video.currentTime = current;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, scrollYProgress]);

  return (
    <section id="tour" ref={sectionRef} className="relative" style={{ height: `${chapters.length * 100}svh` }}>
      {/* Pinned video stage */}
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-sand">
        <video
          ref={videoRef}
          poster="/video/poster.webp"
          muted
          playsInline
          preload="auto"
          aria-label="Tour em vídeo pela clínica Lumina"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-paper/85 via-paper/20 to-paper/30" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-paper to-transparent" />

        {/* Chapter rail */}
        <ol className="absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-4 md:right-8 md:flex">
          {chapters.map((c, i) => (
            <li key={c.id} className="flex items-center justify-end gap-3">
              <span
                className={`text-xs transition-all duration-500 ${
                  i === active ? "translate-x-0 text-ink opacity-100" : "translate-x-2 opacity-0"
                }`}
              >
                {c.label}
              </span>
              <span
                className={`block h-2 rounded-full transition-all duration-500 ${
                  i === active ? "w-8 bg-sage" : "w-2 bg-ink/25"
                }`}
              />
            </li>
          ))}
        </ol>

        {/* Progress bar */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-[3px] bg-ink/10">
          <motion.div style={{ width: barWidth }} className="h-full bg-sage" />
        </div>

        {/* Scroll hint */}
        <motion.div
          style={{ opacity: hintOpacity }}
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-center text-xs uppercase tracking-[0.25em] text-ink/60"
        >
          {ready ? "Role para entrar na clínica" : `Preparando o tour · ${loadPct}%`}
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.6 }}
            className="mx-auto mt-2 block h-6 w-px bg-ink/40"
          />
        </motion.div>
      </div>

      {/* Chapters scroll over the pinned video */}
      <div className="relative -mt-[100svh]">
        <ChapterBlock chapter={chapters[0]} hero>
          <p className="eyebrow mb-5">Odontologia contemporânea · São Paulo</p>
          <h1 className="font-serif text-5xl font-light leading-[1.02] tracking-tight md:text-7xl">
            Um sorriso começa com a sensação de <em className="text-sage">chegar bem.</em>
          </h1>
          <p className="mt-6 max-w-md text-muted md:text-lg">
            Entre, sem sair de casa. Role a página e faça um tour pela nossa clínica antes da sua primeira consulta.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#agendar" className="rounded-full bg-sage px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-sage-dark">
              Agendar avaliação
            </a>
            <a href="#espaco" className="rounded-full border border-ink/20 bg-white/60 px-7 py-3.5 text-sm backdrop-blur transition-colors hover:border-sage">
              Começar o tour ↓
            </a>
          </div>
        </ChapterBlock>

        <ChapterBlock chapter={chapters[1]}>
          <p className="eyebrow mb-4">01 — O espaço</p>
          <h2 className="font-serif text-4xl font-light leading-tight md:text-5xl">Um ambiente pensado para acalmar.</h2>
          <p className="mt-5 text-muted">
            Luz natural, madeira clara e silêncio. Projetamos cada corredor para que a ansiedade fique do lado de fora.
          </p>
          <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {["Biossegurança hospitalar", "Salas individuais", "Acessibilidade total", "Estacionamento"].map((t) => (
              <li key={t} className="flex items-center gap-2"><Dot />{t}</li>
            ))}
          </ul>
        </ChapterBlock>

        <ChapterBlock chapter={chapters[2]} anchor="tratamentos">
          <p className="eyebrow mb-4">02 — Tratamentos</p>
          <h2 className="font-serif text-4xl font-light leading-tight md:text-5xl">Cuidado completo, em um só lugar.</h2>
          <ul className="mt-6 divide-y divide-ink/10">
            {[
              ["Implantes dentários", "Planejamento guiado por computador"],
              ["Lentes de contato dental", "Sorriso natural, desenhado digitalmente"],
              ["Alinhadores invisíveis", "Ortodontia discreta e removível"],
              ["Clareamento", "Resultados seguros em poucas sessões"],
              ["Odontopediatria", "Primeiras consultas sem medo"],
            ].map(([t, d]) => (
              <li key={t} className="flex items-baseline justify-between gap-6 py-3">
                <span className="font-medium">{t}</span>
                <span className="text-right text-sm text-muted">{d}</span>
              </li>
            ))}
          </ul>
        </ChapterBlock>

        <ChapterBlock chapter={chapters[3]}>
          <p className="eyebrow mb-4">03 — Tecnologia</p>
          <h2 className="font-serif text-4xl font-light leading-tight md:text-5xl">Diagnóstico digital. Sem moldes, sem surpresas.</h2>
          <p className="mt-5 text-muted">
            O escaneamento intraoral 3D cria um modelo exato do seu sorriso em minutos. Você vê o resultado do
            tratamento antes mesmo de começar.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[["3D", "Escaneamento intraoral"], ["CAD", "Planejamento digital"], ["Low", "Dose de radiação"]].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-white/70 p-4">
                <p className="font-serif text-2xl text-sage">{k}</p>
                <p className="mt-1 text-xs text-muted">{v}</p>
              </div>
            ))}
          </div>
        </ChapterBlock>

        <ChapterBlock chapter={chapters[4]}>
          <p className="eyebrow mb-4">04 — Conforto</p>
          <h2 className="font-serif text-4xl font-light leading-tight md:text-5xl">Do café na chegada ao último ajuste.</h2>
          <p className="mt-5 text-muted">
            Lounge com café especial, sedação consciente para quem tem medo e horários estendidos para quem tem pressa.
          </p>
          <a href="#agendar" className="mt-7 inline-flex rounded-full bg-ink px-7 py-3.5 text-sm text-white transition-colors hover:bg-sage-dark">
            Quero conhecer pessoalmente →
          </a>
        </ChapterBlock>
      </div>
    </section>
  );
}

function ChapterBlock({
  chapter,
  hero,
  anchor,
  children,
}: {
  chapter: Chapter;
  hero?: boolean;
  anchor?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={anchor ?? chapter.id}
      className={`flex h-[100svh] items-center px-4 md:px-12 ${chapter.side === "right" ? "md:justify-end" : ""}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.5 }}
        transition={{ duration: 0.9, ease }}
        className={hero ? "max-w-2xl md:ml-[4vw]" : "glass w-full max-w-md rounded-3xl p-7 md:mx-[4vw] md:p-9"}
      >
        {children}
      </motion.div>
    </div>
  );
}

function Dot() {
  return <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />;
}
