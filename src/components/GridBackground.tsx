'use client';

import { useEffect, useRef } from 'react';

const CELL = 56;
const SPOT_RADIUS = 280;
const DECAY = 0.925; // per 60fps frame

/**
 * Canvas grid that fills its parent (the hero). Lines brighten around the cursor and the cells
 * the cursor passes through glow, then fade out. Idles (no rAF) when nothing
 * is moving, and renders a static grid when reduced motion is requested.
 */
export function GridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    let width = 0;
    let height = 0;
    let offsetX = 0;
    let offsetY = 0;
    let cols = 0;
    let rows = 0;
    let energy = new Float32Array(0);
    let gridPath = new Path2D();

    const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, presence: 0, targetPresence: 0 };
    let lastCell = -1;
    let raf = 0;
    let lastTime = 0;

    const buildPath = () => {
      gridPath = new Path2D();
      for (let c = 0; c <= cols; c++) {
        const x = Math.round(offsetX + (c - 1) * CELL) + 0.5;
        gridPath.moveTo(x, 0);
        gridPath.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r++) {
        const y = Math.round(offsetY + (r - 1) * CELL) + 0.5;
        gridPath.moveTo(0, y);
        gridPath.lineTo(width, y);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const parent = canvas.parentElement;
      width = parent?.clientWidth ?? window.innerWidth;
      height = parent?.clientHeight ?? window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      offsetX = (width / 2) % CELL;
      offsetY = (height / 2) % CELL;
      cols = Math.ceil(width / CELL) + 2;
      rows = Math.ceil(height / CELL) + 2;
      energy = new Float32Array(cols * rows);
      buildPath();
      draw();
    };

    const cellAt = (x: number, y: number) => {
      const c = Math.floor((x - offsetX) / CELL) + 1;
      const r = Math.floor((y - offsetY) / CELL) + 1;
      if (c < 0 || r < 0 || c >= cols || r >= rows) return -1;
      return r * cols + c;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Trail cells
      for (let i = 0; i < energy.length; i++) {
        const e = energy[i];
        if (e < 0.01) continue;
        const c = i % cols;
        const r = (i - c) / cols;
        const x = offsetX + (c - 1) * CELL;
        const y = offsetY + (r - 1) * CELL;
        ctx.fillStyle = `rgba(255,255,255,${(e * e * 0.055).toFixed(4)})`;
        ctx.fillRect(x + 1, y + 1, CELL - 1, CELL - 1);
      }

      // Base grid
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.045)';
      ctx.stroke(gridPath);

      // Cursor spotlight on the lines
      if (pointer.presence > 0.01) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, SPOT_RADIUS);
        g.addColorStop(0, `rgba(255,255,255,${0.32 * pointer.presence})`);
        g.addColorStop(0.45, `rgba(255,255,255,${0.1 * pointer.presence})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g;
        ctx.stroke(gridPath);

        // Intersection marks near the cursor
        const c0 = Math.max(0, Math.floor((pointer.x - SPOT_RADIUS - offsetX) / CELL) + 1);
        const c1 = Math.min(cols, Math.ceil((pointer.x + SPOT_RADIUS - offsetX) / CELL) + 1);
        const r0 = Math.max(0, Math.floor((pointer.y - SPOT_RADIUS - offsetY) / CELL) + 1);
        const r1 = Math.min(rows, Math.ceil((pointer.y + SPOT_RADIUS - offsetY) / CELL) + 1);
        for (let c = c0; c <= c1; c++) {
          for (let r = r0; r <= r1; r++) {
            const x = Math.round(offsetX + (c - 1) * CELL) + 0.5;
            const y = Math.round(offsetY + (r - 1) * CELL) + 0.5;
            const d = Math.hypot(x - pointer.x, y - pointer.y);
            if (d > SPOT_RADIUS) continue;
            const a = (1 - d / SPOT_RADIUS) ** 2 * 0.7 * pointer.presence;
            ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
            ctx.fillRect(x - 2, y - 0.5, 4, 1);
            ctx.fillRect(x - 0.5, y - 2, 1, 4);
          }
        }
      }
    };

    const tick = (time: number) => {
      const dt = lastTime ? Math.min(time - lastTime, 64) : 16.67;
      lastTime = time;
      const k = 1 - Math.pow(1 - 0.16, dt / 16.67);

      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      pointer.presence += (pointer.targetPresence - pointer.presence) * k * 0.6;

      const cell = pointer.targetPresence > 0 ? cellAt(pointer.x, pointer.y) : -1;
      if (cell >= 0 && cell !== lastCell) energy[cell] = 1;
      lastCell = cell;

      const decay = Math.pow(DECAY, dt / 16.67);
      let active = false;
      for (let i = 0; i < energy.length; i++) {
        if (energy[i] > 0.005) {
          energy[i] *= decay;
          active = true;
        } else energy[i] = 0;
      }

      draw();

      const moving =
        Math.abs(pointer.tx - pointer.x) > 0.3 ||
        Math.abs(pointer.ty - pointer.y) > 0.3 ||
        Math.abs(pointer.targetPresence - pointer.presence) > 0.005;

      if (active || moving) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        lastTime = 0;
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      pointer.targetPresence = 0;
      wake();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        if (pointer.targetPresence !== 0) onLeave();
        return;
      }
      if (pointer.targetPresence === 0) {
        // Jump in from wherever the cursor entered rather than sweeping across the screen.
        if (pointer.presence < 0.05) {
          pointer.x = x;
          pointer.y = y;
        }
      }
      pointer.tx = x;
      pointer.ty = y;
      pointer.targetPresence = 1;
      wake();
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

    if (!reduceMotion && finePointer) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      window.addEventListener('blur', onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="grid-canvas" aria-hidden="true" />;
}
