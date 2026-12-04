import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Move } from "lucide-react";
import { Button } from "@/components/ui/button";
import { THREADS, pointerForce, springStep, tiltOffset, waveAt } from "./motion";

type OrientationConstructor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
type Thread = { offsets: Float32Array; velocities: Float32Array };

export function ThreadsHero() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orientationRef = useRef<(event: DeviceOrientationEvent) => void>(() => {});
  const [permissionNeeded, setPermissionNeeded] = useState(false);
  const [motionMessage, setMotionMessage] = useState("");

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 767px)");
    const css = getComputedStyle(hero);
    const palette = Array.from({ length: 6 }, (_, i) => css.getPropertyValue(`--thread-${i + 1}`).trim());
    let width = 0, height = 0, raf = 0, time = 0, entrance = 0, energy = 0;
    let visible = true, last = 0, scrollY = window.scrollY, tilt = 0, currentTilt = 0;
    let threads: Thread[] = [];
    const step = 12;
    const pointer = { x: -1000, y: -1000, speed: 0, active: false };
    const resize = () => {
      const rect = hero.getBoundingClientRect();
      width = rect.width; height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, THREADS.maxDpr);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const spacing = mobile.matches ? THREADS.mobileSpacing : THREADS.spacing;
      threads = Array.from({ length: Math.ceil(height / spacing) + 2 }, () => ({
        offsets: new Float32Array(Math.ceil(width / step) + 2),
        velocities: new Float32Array(Math.ceil(width / step) + 2),
      }));
      if (reduced.matches) draw(0);
    };
    const draw = (dt: number) => {
      const still = reduced.matches;
      time += dt;
      entrance = still ? THREADS.entranceMs : Math.min(THREADS.entranceMs, entrance + dt * 1000);
      energy *= Math.pow(0.94, dt * 60);
      pointer.speed *= Math.pow(0.9, dt * 60);
      currentTilt += (tilt - currentTilt) * 0.06;
      ctx.clearRect(0, 0, width, height);
      const reveal = 1 - (1 - entrance / THREADS.entranceMs) ** 3;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, width * reveal, height); ctx.clip();
      ctx.lineWidth = 0.85;
      const spacing = mobile.matches ? THREADS.mobileSpacing : THREADS.spacing;
      const radius = mobile.matches ? THREADS.mobileRadius : THREADS.radius;
      threads.forEach((thread, i) => {
        ctx.strokeStyle = palette[i % palette.length] || css.getPropertyValue("--blush").trim();
        ctx.beginPath();
        for (let j = 0; j < thread.offsets.length; j++) {
          const x = j * step;
          const baseY = i * spacing + waveAt(x, still ? 0 : time, i, still ? 0 : energy);
          const target = !still && pointer.active ? pointerForce(x, baseY, pointer.x, pointer.y, radius, pointer.speed) : 0;
          if (!still) {
            const next = springStep(thread.offsets[j] ?? 0, thread.velocities[j] ?? 0, target);
            thread.offsets[j] = next.offset; thread.velocities[j] = next.velocity;
          }
          const y = baseY + (still ? 0 : (thread.offsets[j] ?? 0) + currentTilt * (x / Math.max(width, 1) - 0.5));
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      ctx.restore();
      canvas.dataset["ready"] = "true";
    };
    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.035) : 1 / 60;
      last = now; draw(dt);
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(raf); last = 0;
      const running = visible && !document.hidden && !reduced.matches;
      canvas.dataset["running"] = String(running);
      if (running) raf = requestAnimationFrame(frame); else if (reduced.matches) draw(0);
    };
    const move = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      if (pointer.active) pointer.speed = Math.min(45, Math.hypot(x - pointer.x, y - pointer.y));
      pointer.x = x; pointer.y = y; pointer.active = true;
    };
    const leave = () => { pointer.active = false; };
    const release = (event: PointerEvent) => { if (event.pointerType !== "mouse") leave(); };
    const scroll = () => {
      energy = Math.min(1.5, energy + Math.abs(window.scrollY - scrollY) * 0.005);
      scrollY = window.scrollY;
    };
    const orientation = (event: DeviceOrientationEvent) => {
      if (event.gamma !== null) tilt = tiltOffset(event.gamma);
    };
    orientationRef.current = orientation;
    const orientationApi = window.DeviceOrientationEvent as OrientationConstructor | undefined;
    if (!reduced.matches && orientationApi?.requestPermission && window.matchMedia("(pointer: coarse)").matches) {
      setPermissionNeeded(true);
    } else if (!reduced.matches) window.addEventListener("deviceorientation", orientation);
    const observer = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? false; sync(); });
    observer.observe(hero);
    const resizer = new ResizeObserver(resize); resizer.observe(hero);
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("pointerup", release);
    hero.addEventListener("pointercancel", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    resize(); sync();
    return () => {
      cancelAnimationFrame(raf); observer.disconnect(); resizer.disconnect();
      hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("pointerup", release); hero.removeEventListener("pointercancel", leave);
      window.removeEventListener("scroll", scroll); window.removeEventListener("deviceorientation", orientation);
      document.removeEventListener("visibilitychange", sync); reduced.removeEventListener("change", sync);
    };
  }, []);

  const enableMotion = async () => {
    const api = window.DeviceOrientationEvent as OrientationConstructor | undefined;
    if (!api?.requestPermission) return;
    try {
      const permission = await api.requestPermission();
      if (permission === "granted") {
        window.addEventListener("deviceorientation", orientationRef.current);
        setPermissionNeeded(false); setMotionMessage("");
      } else setMotionMessage("Movimento não autorizado. Os fios continuam animados.");
    } catch { setMotionMessage("Não foi possível ativar o movimento neste aparelho."); }
  };

  return (
    <section ref={heroRef} className="threads-hero" aria-label="Fiora Fio — Feito à mão, ponto por ponto">
      <canvas ref={canvasRef} aria-hidden="true" className="threads-canvas" />
      <div className="threads-copy">
        <p className="editorial-eyebrow hero-enter hero-enter-1">Fiora Fio · Ateliê de crochê</p>
        <h1 className="hero-enter hero-enter-2">Feito à mão,<br /><em>ponto por ponto.</em></h1>
        <p className="threads-description hero-enter hero-enter-3">Amigurumis, roupas e acessórios.<br />Pequenos mundos tecidos com carinho.</p>
        <div className="threads-actions hero-enter hero-enter-4">
          <Button variant="editorial" size="lg" asChild><Link to="/loja" search={{ colecao: undefined, categoria: undefined, busca: undefined }}>Explorar a loja <ArrowUpRight /></Link></Button>
          <Button variant="editorialOutline" size="lg" asChild><Link to="/encomenda">Encomenda personalizada <ArrowUpRight /></Link></Button>
        </div>
      </div>
      <div className="threads-bottom hero-enter hero-enter-5">
        <p className="threads-quote">“Cada ponto guarda um pedacinho de carinho.”<span>Por Ana Beatriz</span></p>
        <a href="#colecoes" className="editorial-eyebrow threads-scroll">Nossas coleções <ArrowDown size={15} /></a>
      </div>
      {permissionNeeded && <div className="threads-permission"><Button variant="editorialOutline" size="sm" onClick={enableMotion}><Move /> Ativar movimento</Button><p role="status">{motionMessage}</p></div>}
    </section>
  );
}