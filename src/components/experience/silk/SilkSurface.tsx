'use client';

/**
 * SilkSurface — the page's single WebGL canvas.
 *
 * A fixed, full-viewport canvas behind the content. It draws only while a
 * "silk zone" (the hero, the contact section) is on screen and the tab is
 * visible, and it stops completely otherwise. Quality follows the motion tier;
 * a frame watchdog steps the tier down if frames stay slow, and on 'low' or
 * 'static' the canvas is never created (the CSS still in each zone shows instead).
 */

import { useEffect, useRef } from 'react';
import { SILK_FRAGMENT, SILK_VERTEX } from './silkShader';
import {
  createFrameWatchdog,
  detectMotionTier,
  hasFinePointer,
  onMotionTierChange,
  type MotionTier,
} from '../../../lib/motion/tier';

type Zone = { el: HTMLElement; calm: number };

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Silk shader compile failed: ${log}`);
  }
  return shader;
}

export default function SilkSurface() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let tier: MotionTier = detectMotionTier();
    if (tier === 'low' || tier === 'static') return;

    // A fresh canvas per mount: a WebGL context that was released can't be reused
    // (React re-runs effects in development, and routes can remount this component).
    const canvas = document.createElement('canvas');
    canvas.className = 'sx-silk-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      canvas.remove();
      return;
    }

    let program: WebGLProgram;
    try {
      const vs = compile(gl, gl.VERTEX_SHADER, SILK_VERTEX);
      const fs = compile(gl, gl.FRAGMENT_SHADER, SILK_FRAGMENT);
      program = gl.createProgram()!;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link failed');
    } catch (err) {
      console.warn('[silk] falling back to still image', err);
      canvas.remove();
      return;
    }

    // One full-screen triangle.
    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);

    const u = {
      res: gl.getUniformLocation(program, 'uRes'),
      time: gl.getUniformLocation(program, 'uTime'),
      pointer: gl.getUniformLocation(program, 'uPointer'),
      press: gl.getUniformLocation(program, 'uPress'),
      intro: gl.getUniformLocation(program, 'uIntro'),
      calm: gl.getUniformLocation(program, 'uCalm'),
      weave: gl.getUniformLocation(program, 'uWeave'),
      ripple: gl.getUniformLocation(program, 'uRipple'),
      hover: gl.getUniformLocation(program, 'uHover'),
    };

    // ---- sizing -----------------------------------------------------------
    let scale = 1;
    const applyQuality = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, tier === 'high' ? 1.5 : 1);
      scale = tier === 'high' ? dpr : 0.6;
      gl.uniform1f(u.weave, tier === 'high' ? 1 : 0);
      resize();
    };
    const resize = () => {
      const w = Math.max(1, Math.round(window.innerWidth * scale));
      const h = Math.max(1, Math.round(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(u.res, w, h);
    };

    // ---- zones (where silk is visible) ---------------------------------------
    const zones: Zone[] = Array.from(document.querySelectorAll<HTMLElement>('[data-silk-zone]')).map((el) => ({
      el,
      calm: el.dataset.silkZone === 'calm' ? 1 : 0,
    }));
    const visible = new Set<HTMLElement>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement)));
        wake();
      },
      { rootMargin: '10% 0px' }
    );
    zones.forEach((z) => io.observe(z.el));

    // ---- pointer (fine pointers on the high tier only) -------------------------
    const interactive = () => tier === 'high' && hasFinePointer();
    const target = { x: 0.6, y: 0.1, press: 0, hover: 0 };
    const current = { x: 0.6, y: 0.1, press: 0, hover: 0 };
    const ripple = { x: 0, y: 0, start: -1 };
    let lastMove = 0;
    const toFold = (clientX: number, clientY: number) => {
      const aspect = window.innerWidth / window.innerHeight;
      return { x: (clientX / window.innerWidth - 0.5) * aspect * 2.3, y: (0.5 - clientY / window.innerHeight) * 2.3 };
    };
    const onPointer = (e: PointerEvent) => {
      if (!interactive()) return;
      const f = toFold(e.clientX, e.clientY);
      target.x = f.x;
      target.y = f.y;
      target.press = 1;
      target.hover = 1;
      lastMove = performance.now();
      wake();
    };
    const onLeave = () => {
      target.hover = 0;
      target.press = 0;
    };
    // A click or tap inside a silk zone sends a ripple through the fabric (all tiers that draw).
    const onDown = (e: PointerEvent) => {
      const inZone = zones.some((z) => visible.has(z.el) && z.el.contains(e.target as Node));
      if (!inZone) return;
      const f = toFold(e.clientX, e.clientY);
      ripple.x = f.x;
      ripple.y = f.y;
      ripple.start = elapsed;
      wake();
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    // ---- loop ----------------------------------------------------------------
    let raf = 0;
    let running = false;
    let last = performance.now();
    let elapsed = 0;
    const introStart = performance.now();
    const watchdog = createFrameWatchdog(24, 2000);
    let readyFlagged = false;

    const frame = (now: number) => {
      const dt = now - last;
      last = now;

      // Background tabs get no animation frames from the browser, so only the
      // on-screen zones decide whether to keep drawing.
      if (!visible.size) {
        running = false;
        return;
      }

      // Opacity and composition from the zones on screen.
      let alpha = 0;
      let calm = 0;
      const vh = window.innerHeight;
      zones.forEach((z) => {
        if (!visible.has(z.el)) return;
        const r = z.el.getBoundingClientRect();
        let a: number;
        if (z.calm) {
          a = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.6)));
        } else {
          a = Math.min(1, Math.max(0, r.bottom / (r.height * 0.85)));
        }
        if (a > alpha) {
          alpha = a;
          calm = z.calm;
        }
      });
      canvas.style.opacity = alpha.toFixed(3);

      if (alpha > 0.01) {
        elapsed += Math.min(dt, 50) / 1000;
        const intro = Math.min(1, (now - introStart) / 1600);
        const easedIntro = 1 - Math.pow(1 - intro, 3);

        if (now - lastMove > 900) target.press = 0;
        if (now - lastMove > 2500) target.hover = 0;
        const k = 1 - Math.pow(0.0015, Math.min(dt, 50) / 1000); // frame-rate independent damping
        current.x += (target.x - current.x) * k;
        current.y += (target.y - current.y) * k;
        current.press += (target.press - current.press) * k * 0.6;
        current.hover += (target.hover - current.hover) * k * 0.35;
        const rippleAge = ripple.start < 0 ? -1 : elapsed - ripple.start;
        if (rippleAge > 4) ripple.start = -1;
        gl.uniform3f(u.ripple, ripple.x, ripple.y, rippleAge);
        gl.uniform1f(u.hover, current.hover);

        gl.uniform1f(u.time, elapsed);
        gl.uniform2f(u.pointer, current.x, current.y);
        gl.uniform1f(u.press, current.press);
        gl.uniform1f(u.intro, easedIntro);
        gl.uniform1f(u.calm, calm);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        if (!readyFlagged) {
          readyFlagged = true;
          document.documentElement.classList.add('sx-silk-live');
        }
        if (watchdog(dt)) return; // tier listener handles the change
      }
      raf = requestAnimationFrame(frame);
    };

    function wake() {
      if (running || !visible.size) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    const onVisibility = () => wake();
    const onResize = () => resize();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });

    const stopForGood = () => {
      cancelAnimationFrame(raf);
      running = false;
      canvas.style.opacity = '0';
      document.documentElement.classList.remove('sx-silk-live');
    };

    const offTier = onMotionTierChange((next) => {
      tier = next;
      if (tier === 'low' || tier === 'static') {
        stopForGood();
        visible.clear();
        return;
      }
      applyQuality();
      wake();
    });

    applyQuality();
    wake();

    return () => {
      stopForGood();
      offTier();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className="sx-silk-host" aria-hidden="true" />;
}
