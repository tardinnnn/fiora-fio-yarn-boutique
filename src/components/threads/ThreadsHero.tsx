import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  THREADS,
  orientationTilt,
  pointerForce,
  scrollEnergy,
  springStep,
  tiltOffset,
  visiblePoints,
  waveAt,
  type Wave,
} from "./motion";

type OrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<string>;
};
type Point = { x: number; y: number; o: number; v: number };
type Thread = Wave & { pts: Point[]; color: string; width: number };

export function ThreadsHero() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orientationRef = useRef<(event: DeviceOrientationEvent) => void>(() => {});
  const [permissionNeeded, setPermissionNeeded] = useState(false);
  const [motionMessage, setMotionMessage] = useState("");

  useEffect(() => {
    const hero = heroRef.current,
      canvas = canvasRef.current;
    if (!hero || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const css = getComputedStyle(hero);
    const palette = Array.from({ length: 6 }, (_, i) =>
      css.getPropertyValue(`--thread-${i + 1}`).trim(),
    );
    let width = 0,
      height = 0,
      raf = 0,
      energy = 0,
      tilt = 0,
      sm = 0,
      last = 0;
    let visible = true,
      lastY = window.scrollY,
      touchTimer = 0;
    const born = performance.now();
    let lines: Thread[] = [];
    const pointer = { x: -999, y: -999, px: -999, py: -999 };
    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, THREADS.maxDpr);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = width < 600 ? THREADS.mobileSpacing : THREADS.spacing;
      const n = Math.ceil(height / gap) + 4,
        step = width < 600 ? 10 : 14,
        m = Math.ceil(width / step) + 3;
      lines = Array.from({ length: n }, (_, i) => ({
        y: (i - 2) * gap + Math.random() * 8,
        pts: Array.from({ length: m }, (_, j) => ({ x: (j - 1) * step, y: 0, o: 0, v: 0 })),
        color: palette[i % palette.length] ?? css.getPropertyValue("--blush").trim(),
        width: i % 7 === 3 ? 2.1 : 1.1 + Math.random() * 0.6,
        a: 10 + Math.random() * 16,
        f: 0.0016 + Math.random() * 0.0022,
        f2: 0.004 + Math.random() * 0.003,
        s: 0.25 + Math.random() * 0.35,
        ph: Math.random() * 6.28,
        d: i * 0.035,
      }));
      if (reduced.matches) draw(performance.now(), 0);
    };
    const draw = (now: number, dt: number) => {
      const still = reduced.matches,
        t = still ? 0 : now / 1000;
      const speed =
        pointer.px > -900 && pointer.x > -900
          ? Math.hypot(pointer.x - pointer.px, pointer.y - pointer.py)
          : 0;
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      sm += (tilt - sm) * 0.05;
      energy *= Math.pow(0.96, dt * 60);
      const radius = width < 600 ? THREADS.mobileRadius : THREADS.radius;
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const line of lines) {
        const show = still ? line.pts.length : visiblePoints(line.pts.length, now - born, line.d);
        if (show < 2) continue;
        ctx.beginPath();
        for (const p of line.pts) {
          const base =
            waveAt(p.x, t, line, still ? 0 : energy, still) +
            (still ? 0 : tiltOffset(sm, p.x, width));
          const target = still ? 0 : pointerForce(p.x, base, pointer.x, pointer.y, radius, speed);
          if (!still) {
            const next = springStep(p.o, p.v, target);
            p.o = next.offset;
            p.v = next.velocity;
          }
          p.y = base + (still ? 0 : p.o);
        }
        const first = line.pts[0];
        if (!first) continue;
        ctx.moveTo(first.x, first.y);
        for (let j = 1; j < show - 1; j++) {
          const a = line.pts[j],
            b = line.pts[j + 1];
          if (a && b) ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
        }
        ctx.strokeStyle = line.color;
        ctx.lineWidth = line.width;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      canvas.dataset["ready"] = "true";
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      draw(now, dt);
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      const running = visible && !document.hidden && !reduced.matches;
      canvas.dataset["running"] = String(running);
      if (running) raf = requestAnimationFrame(frame);
      else if (reduced.matches) draw(performance.now(), 0);
    };
    const move = (event: PointerEvent) => {
      window.clearTimeout(touchTimer);
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const leave = () => {
      pointer.x = -999;
      pointer.y = -999;
    };
    const release = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") touchTimer = window.setTimeout(leave, 300);
    };
    const scroll = () => {
      energy = scrollEnergy(energy, window.scrollY - lastY);
      lastY = window.scrollY;
    };
    const orientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || reduced.matches) return;
      const t = orientationTilt(event.gamma, event.beta, window.screen.orientation?.angle ?? 0);
      energy = Math.min(2.5, energy + Math.abs(t - tilt) * 0.6);
      tilt = t;
    };
    orientationRef.current = orientation;
    const api = window.DeviceOrientationEvent as OrientationConstructor | undefined;
    if (
      !reduced.matches &&
      api?.requestPermission &&
      window.matchMedia("(pointer: coarse)").matches
    )
      setPermissionNeeded(true);
    else if (!reduced.matches && api) window.addEventListener("deviceorientation", orientation);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    });
    observer.observe(hero);
    const resizer = new ResizeObserver(build);
    resizer.observe(hero);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    build();
    sync();
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(touchTimer);
      observer.disconnect();
      resizer.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("deviceorientation", orientation);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  const enableMotion = async () => {
    const api = window.DeviceOrientationEvent as OrientationConstructor | undefined;
    if (!api?.requestPermission) return;
    try {
      if ((await api.requestPermission()) === "granted") {
        window.addEventListener("deviceorientation", orientationRef.current);
        setPermissionNeeded(false);
        setMotionMessage("");
      } else setMotionMessage("Movimento não autorizado.");
    } catch {
      setMotionMessage("Não foi possível ativar o movimento neste aparelho.");
    }
  };
  return (
    <section
      ref={heroRef}
      className="threads-hero"
      aria-label="Fiora Fio — Feito à mão, ponto por ponto"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="threads-canvas" />
      <div className="threads-copy">
        <p className="editorial-eyebrow hero-enter hero-enter-1">
          Amigurumis • Roupas • Acessórios
        </p>
        <h1 className="hero-enter hero-enter-2">
          Feito à mão, <em>ponto por ponto</em>
        </h1>
        <p className="threads-quote hero-enter hero-enter-3">
          “Cada laçada guarda um pedacinho de carinho, nostalgia e magia geek.”
        </p>
        <div className="threads-actions hero-enter hero-enter-4">
          <Button variant="editorial" size="lg" className="threads-primary" asChild>
            <Link
              to="/loja"
              search={{ colecao: undefined, categoria: undefined, busca: undefined }}
            >
              Ver a loja
            </Link>
          </Button>
          <Button variant="editorialOutline" size="lg" className="threads-secondary" asChild>
            <Link to="/encomenda">Encomenda personalizada</Link>
          </Button>
        </div>
      </div>
      <Button variant="editorial" size="icon" className="threads-down" asChild>
        <a href="#colecoes" aria-label="Rolar para a loja">
          <ArrowDown />
        </a>
      </Button>
      {permissionNeeded && (
        <div className="threads-permission">
          <Button variant="editorialOutline" size="sm" onClick={enableMotion}>
            Ativar movimento
          </Button>
          <p role="status">{motionMessage}</p>
        </div>
      )}
    </section>
  );
}
