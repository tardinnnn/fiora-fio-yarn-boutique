import { useEffect, useRef } from "react";

export function EditorialCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dot = dotRef.current,
      ring = ringRef.current;
    if (!dot || !ring) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0,
      active = false;
    const pointer = { x: -100, y: -100, rx: -100, ry: -100 };
    const hide = () => {
      active = false;
      dot.hidden = true;
      ring.hidden = true;
    };
    const move = (event: PointerEvent) => {
      if (!fine.matches || reduced.matches || event.pointerType !== "mouse") {
        hide();
        return;
      }
      if (!active) {
        pointer.rx = event.clientX;
        pointer.ry = event.clientY;
      }
      active = true;
      dot.hidden = false;
      ring.hidden = false;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      const target = event.target;
      ring.dataset["expanded"] = String(
        target instanceof Element &&
          !!target.closest("a, button, input, select, textarea, [role='button']"),
      );
    };
    const frame = (now: number) => {
      if (active) {
        const damping = 0.16;
        pointer.rx += (pointer.x - pointer.rx) * damping;
        pointer.ry += (pointer.y - pointer.ry) * damping;
        ring.style.transform = `translate3d(${pointer.rx}px, ${pointer.ry}px, 0) rotate(${(now / 1000) * 40}deg)`;
      }
      if (fine.matches && !reduced.matches && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      hide();
      document.documentElement.dataset["editorialCursor"] = String(
        fine.matches && !reduced.matches,
      );
      if (fine.matches && !reduced.matches && !document.hidden) raf = requestAnimationFrame(frame);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    fine.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      fine.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      delete document.documentElement.dataset["editorialCursor"];
    };
  }, []);
  return (
    <>
      <div ref={dotRef} className="editorial-cursor-dot" hidden aria-hidden="true" />
      <div ref={ringRef} className="editorial-cursor-ring" hidden aria-hidden="true" />
    </>
  );
}
