'use client';
import { useEffect } from 'react';

const COLORS = ['#F97316','#ef4444','#f59e0b','#fb923c','#fbbf24'];

export default function CursorEffect() {
  useEffect(() => {
    const dot  = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    if (!dot || !ring) return;

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let frame;
    let lastX = 0, lastY = 0, particleTimer = 0;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const spawnParticle = (x, y) => {
      const p = document.createElement('div');
      p.className = 'cursor-particle';
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const size  = 4 + Math.random() * 6;
      p.style.cssText = `
        left:${x}px; top:${y}px;
        width:${size}px; height:${size}px;
        background:${color};
        transform:translate(-50%,-50%);
      `;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 800);
    };

    const animate = (ts) => {
      dot.style.left  = mouseX + 'px';
      dot.style.top   = mouseY + 'px';

      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      ring.style.left = ringX + 'px';
      ring.style.top  = ringY + 'px';

      const dist = Math.hypot(mouseX - lastX, mouseY - lastY);
      if (dist > 8 && ts - particleTimer > 60) {
        spawnParticle(mouseX, mouseY);
        lastX = mouseX; lastY = mouseY;
        particleTimer = ts;
      }

      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div id="cursor-dot" />
      <div id="cursor-ring" />
    </>
  );
}
