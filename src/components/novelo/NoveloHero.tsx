import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import tramaAsset from "@/assets/trama-croche.jpg.asset.json";
import { introState } from "./state";
import {
  BEATS,
  bandAt,
  beatFade,
  clamp01,
  damp,
  headerVisible,
  letterReveal,
  logoDrawAt,
  range,
  scrollCueAt,
  smoothstep,
} from "./timeline";

const NoveloScene = lazy(() => import("./NoveloScene"));

type Mode = "pending" | "3d" | "static";
const SUBTITLE = "Amigurumis, roupas e acessórios feitos à mão, ponto por ponto.";
const LOGO_DASH = 2600;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function HeroButtons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="lg" className="rounded-full px-8 text-base" asChild>
        <Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }}>
          Ver a loja <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
      <Button size="lg" variant="outline" className="rounded-full border-terracotta/40 bg-cream/70 px-8 text-base" asChild>
        <Link to="/encomenda">Encomenda personalizada</Link>
      </Button>
    </div>
  );
}

function StaticHero() {
  return (
    <section className="relative flex min-h-[92vh] items-center justify-center overflow-hidden text-center">
      <img
        src={tramaAsset.url}
        alt="Close da trama de crochê em tons de rosa e terracota"
        className="absolute inset-0 h-full w-full object-cover"
        fetchPriority="high"
        width={1792}
        height={1008}
      />
      <div className="absolute inset-0 bg-linear-to-b novelo-static-wash" />
      <div className="relative px-4 py-24">
        <h1 className="font-script text-7xl font-bold text-intro-ink drop-shadow-lg md:text-9xl">Fiora Fio</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg font-semibold text-intro-ink drop-shadow md:text-xl">{SUBTITLE}</p>
        <div className="mt-8">
          <HeroButtons />
        </div>
      </div>
    </section>
  );
}

function Letters({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="inline-block will-change-transform" style={{ opacity: 0 }}>
          {ch === " " ? "\u00a0" : ch}
          {ch === " " && <wbr />}
        </span>
      ))}
    </>
  );
}

export function NoveloHero() {
  const [mode, setMode] = useState<Mode>("pending");
  const [mobile, setMobile] = useState(false);
  const [moduleLoaded, setModuleLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [preloaderGone, setPreloaderGone] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const logoRef = useRef<HTMLDivElement>(null);
  const logoTextRef = useRef<SVGTextElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const bandInnerRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const windRef = useRef<SVGCircleElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const stage = useRef({ target: 10, shown: 0 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMobile(window.matchMedia("(max-width: 768px)").matches);
    setMode(reduced || !hasWebGL() ? "static" : "3d");
  }, []);

  // header hidden during acts 1-4 (only while the 3D intro runs)
  useEffect(() => {
    if (mode !== "3d") return;
    if (import.meta.env.DEV) {
      (window as unknown as { __novelo: typeof introState }).__novelo = introState;
    }
    const root = document.documentElement;
    root.dataset["intro"] = "hidden";
    return () => {
      delete root.dataset["intro"];
    };
  }, [mode]);

  useEffect(() => {
    if (moduleLoaded) stage.current.target = Math.max(stage.current.target, 70);
    if (ready) stage.current.target = 100;
  }, [moduleLoaded, ready]);

  const onReady = useCallback(() => setReady(true), []);

  // pointer + gyroscope parallax
  useEffect(() => {
    if (mode !== "3d") return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      introState.mx = (e.clientX / window.innerWidth) * 2 - 1;
      introState.my = -((e.clientY / window.innerHeight) * 2 - 1);
      introState.hasPointer = true;
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      introState.mx = Math.max(-1, Math.min(1, e.gamma / 30));
      introState.my = Math.max(-1, Math.min(1, -(e.beta - 45) / 30));
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [mode]);

  // DOM overlay stepper: reads scroll, damps it (scrub) and drives every overlay element.
  useEffect(() => {
    if (mode !== "3d") return;
    let raf = 0;
    let last = performance.now();
    let headerShown: boolean | null = null;
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const sec = sectionRef.current;
      if (sec) {
        const rect = sec.getBoundingClientRect();
        const span = rect.height - window.innerHeight;
        introState.target = span > 0 ? clamp01(-rect.top / span) : 0;
      }
      introState.current = damp(introState.current, introState.target, dt);
      const p = introState.current;

      BEATS.forEach((beat, bi) => {
        const el = beatRefs.current[bi];
        if (!el) return;
        const lp = range(beat.start, beat.end, p);
        const active = p >= beat.start && p <= beat.end;
        el.style.visibility = active ? "visible" : "hidden";
        if (!active) return;
        el.style.opacity = String(beatFade(lp));
        el.style.color = "var(--intro-ink)";
        const kids = el.children;
        for (let i = 0; i < kids.length; i++) {
          const k = kids[i] as HTMLElement;
          const a = letterReveal(lp, i, kids.length);
          k.style.opacity = String(a);
          k.style.transform = `translateY(${(1 - a) * 0.45}em)`;
          k.style.filter = a >= 1 ? "none" : `blur(${(1 - a) * 10}px)`;
        }
      });

      const draw = logoDrawAt(p);
      const band = bandAt(p);
      if (logoRef.current) {
        const vis = smoothstep(0.72, 0.76, p) * (1 - smoothstep(0.9, 0.95, p));
        logoRef.current.style.opacity = String(vis);
        logoRef.current.style.visibility = vis > 0 ? "visible" : "hidden";
      }
      if (logoTextRef.current) {
        logoTextRef.current.style.strokeDashoffset = String(LOGO_DASH * (1 - draw));
        logoTextRef.current.style.fillOpacity = String(smoothstep(0.65, 1, draw));
      }
      if (subRef.current) {
        const s = smoothstep(0.82, 0.87, p);
        subRef.current.style.opacity = String(s);
        subRef.current.style.transform = `translateY(${(1 - s) * 16}px)`;
      }
      if (bandRef.current) bandRef.current.style.transform = `translateY(${(1 - band) * 102}%)`;
      if (bandInnerRef.current) {
        const b = smoothstep(0.94, 0.99, p);
        bandInnerRef.current.style.opacity = String(b);
        bandInnerRef.current.style.pointerEvents = b > 0.5 ? "auto" : "none";
      }
      if (cueRef.current) cueRef.current.style.opacity = String(scrollCueAt(p));
      if (skipRef.current) {
        const s = 1 - smoothstep(0.88, 0.92, p);
        skipRef.current.style.opacity = String(s);
        skipRef.current.style.pointerEvents = s > 0.2 ? "auto" : "none";
      }
      const show = headerVisible(p);
      if (show !== headerShown) {
        headerShown = show;
        document.documentElement.dataset["intro"] = show ? "shown" : "hidden";
      }

      // preloader: a thread winding into a ball
      const st = stage.current;
      st.shown += (st.target - st.shown) * Math.min(1, dt * 4);
      if (pctRef.current) pctRef.current.textContent = `${Math.round(st.shown)}%`;
      if (windRef.current) windRef.current.style.strokeDashoffset = String(260 * (1 - st.shown / 100));

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setPreloaderGone(true), 900);
    return () => window.clearTimeout(id);
  }, [ready]);

  const skip = () => {
    const sec = sectionRef.current;
    if (!sec) return;
    const top = sec.getBoundingClientRect().top + window.scrollY + sec.offsetHeight;
    introState.current = 1;
    window.scrollTo({ top, behavior: "auto" });
  };

  if (mode === "static") return <StaticHero />;

  return (
    <section
      ref={sectionRef}
      aria-label="Fiora Fio — Dentro do Novelo"
      className="relative"
      style={{ height: mobile ? "300vh" : "500vh" }}
    >
      <div
        className="novelo-stage sticky top-0 h-svh w-full overflow-hidden"
        data-scene-ready={ready ? "true" : undefined}
      >
        {mode === "3d" && (
          <Suspense fallback={null}>
            <SceneLoaded onLoaded={() => setModuleLoaded(true)}>
              <NoveloScene mobile={mobile} onReady={onReady} />
            </SceneLoaded>
          </Suspense>
        )}

        {/* Act texts */}
        <h1 className="sr-only">Fiora Fio — {SUBTITLE}</h1>
        {BEATS.map((b, i) => (
          <div
            key={b.text}
            ref={(el) => {
              beatRefs.current[i] = el;
            }}
            aria-hidden="true"
            className="font-display pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-4 text-center novelo-beat leading-tight text-intro-ink"
            style={{ visibility: "hidden" }}
          >
            <Letters text={b.text} />
          </div>
        ))}

        {/* Act 4: logo written by the thread */}
        <div
          ref={logoRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[9%] flex flex-col items-center px-4"
          style={{ visibility: "hidden" }}
        >
          <svg viewBox="0 0 900 230" className="w-[92vw] max-w-4xl">
            <text
              ref={logoTextRef}
              x="450"
              y="170"
              textAnchor="middle"
              className="font-script"
              style={{
                fontSize: 190,
                fontWeight: 700,
                fill: "var(--terracotta)",
                fillOpacity: 0,
                stroke: "var(--yarn-pink)",
                strokeWidth: 3,
                strokeDasharray: LOGO_DASH,
                strokeDashoffset: LOGO_DASH,
                paintOrder: "stroke",
              }}
            >
              Fiora Fio
            </text>
          </svg>
        </div>
        <p
          ref={subRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[14%] px-6 text-center text-lg font-bold text-chocolate md:text-2xl"
          style={{ opacity: 0 }}
        >
          {SUBTITLE}
        </p>

        {/* Act 5: stitched cream band rises */}
        <div ref={bandRef} className="novelo-paper absolute inset-0" style={{ transform: "translateY(102%)" }}>
          <div className="stitch-line absolute inset-x-0 top-3 h-0" aria-hidden="true" />
          <div ref={bandInnerRef} className="flex h-full flex-col items-center justify-center px-4 text-center" style={{ opacity: 0 }}>
            <p className="font-script text-6xl font-bold text-terracotta md:text-8xl">Fiora Fio</p>
            <p className="mx-auto mt-3 max-w-xl text-lg font-semibold text-chocolate/85 md:text-xl">{SUBTITLE} 💗</p>
            <div className="mt-8">
              <HeroButtons />
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div ref={cueRef} className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-1 text-intro-ink">
          <svg width="34" height="70" viewBox="0 0 34 70" aria-hidden="true">
            <circle cx="17" cy="15" r="12" fill="var(--yarn-pink)" />
            <path d="M8 9 Q17 15 26 9 M7 16 Q17 23 27 16 M9 22 Q17 27 25 22" stroke="var(--intro-ink)" strokeWidth="1.4" fill="none" opacity=".6" />
            <path className="yarn-unroll" d="M17 27 C 10 38, 24 46, 17 58 C 13 64, 19 66, 17 70" stroke="var(--yarn-pink)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </svg>
          <span className="text-xs font-bold tracking-wide">role para entrar</span>
        </div>

        <Button
          ref={skipRef}
          type="button"
          onClick={skip}
          variant="outline"
          className="absolute bottom-6 right-24 z-10 gap-1 rounded-full border-intro-ink/20 bg-intro-paper/90 px-4 py-2 text-xs font-bold text-intro-ink hover:bg-intro-paper md:right-24"
        >
          Pular intro <ArrowDown className="h-3.5 w-3.5" />
        </Button>

        {/* Preloader */}
        {!preloaderGone && (
          <div
            ref={preRef}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 novelo-paper text-intro-ink transition-opacity duration-700"
            style={{ opacity: ready ? 0 : 1 }}
            role="status"
            aria-label="Carregando"
          >
            <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
              <circle cx="48" cy="48" r="26" fill="none" stroke="var(--yarn-lilac)" strokeWidth="3" />
              <circle
                ref={windRef}
                cx="48"
                cy="48"
                r="26"
                fill="none"
                stroke="var(--yarn-pink)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray="6 4"
                style={{ strokeDasharray: 260, strokeDashoffset: 260, transform: "rotate(-90deg)", transformOrigin: "center" }}
              />
              <path d="M74 48 C 84 60, 70 70, 90 84" stroke="var(--yarn-pink)" strokeWidth="2" fill="none" strokeLinecap="round" />
            </svg>
            <span ref={pctRef} className="font-display text-2xl">0%</span>
            <span className="text-xs font-semibold text-intro-ink/70">enrolando o novelo…</span>
          </div>
        )}
      </div>
    </section>
  );
}

function SceneLoaded({ onLoaded, children }: { onLoaded: () => void; children: React.ReactNode }) {
  useEffect(() => {
    onLoaded();
  }, [onLoaded]);
  return <>{children}</>;
}
