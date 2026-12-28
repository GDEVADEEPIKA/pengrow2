import React, { useEffect, useRef } from 'react';

const SPRITE_W = 262;
const SPRITE_H = 236;
const EDGE_Y = 195;

interface CardPenguinProps {
  thinking: boolean;
  height?: number;
  className?: string;
}

/**
 * Exact Canvas port of com.example.pengrow.ui.components.CardPenguin.kt
 * Rises up from behind the auth card's top edge, hands resting on the edge,
 * and crossfades to penguin_think.png while any input inside the card is focused.
 */
export const CardPenguin: React.FC<CardPenguinProps> = ({
  thinking,
  height = 54,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const thinkingRef = useRef(thinking);
  thinkingRef.current = thinking;

  const totalHeight = height * (SPRITE_H / EDGE_Y);
  const width = totalHeight * (SPRITE_W / SPRITE_H);
  const drop = totalHeight - height;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const restImg = new Image();
    const thinkImg = new Image();
    restImg.src = `${import.meta.env.BASE_URL}android-res/drawable-nodpi/penguin_rest.png`;
    thinkImg.src = `${import.meta.env.BASE_URL}android-res/drawable-nodpi/penguin_think.png`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(totalHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const startTime = performance.now();
    let thinkProgress = thinkingRef.current ? 1 : 0;
    let lastTime = startTime;
    let rafId = 0;

    // Approximate FastOutSlowIn cubic bezier
    const easeFastOutSlowIn = (x: number) =>
      x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const rawRise = Math.min(1, (now - startTime) / 280);
      const r = easeFastOutSlowIn(rawRise);

      const target = thinkingRef.current ? 1 : 0;
      const step = dt / 0.22;
      if (thinkProgress < target) {
        thinkProgress = Math.min(target, thinkProgress + step);
      } else if (thinkProgress > target) {
        thinkProgress = Math.max(target, thinkProgress - step);
      }

      ctx.clearRect(0, 0, width, totalHeight);

      const edge = totalHeight * (EDGE_Y / SPRITE_H);
      const bottom = edge + (totalHeight - edge) * r * r * r;

      ctx.save();
      ctx.beginPath();
      ctx.rect(-width, -totalHeight, width * 3, bottom + totalHeight);
      ctx.clip();

      const offsetY = (1 - r) * edge;
      ctx.translate(0, offsetY);

      if (restImg.complete && restImg.naturalWidth > 0) {
        ctx.globalAlpha = 1 - thinkProgress;
        ctx.drawImage(restImg, 0, 0, width, totalHeight);
      }
      if (thinkProgress > 0.01 && thinkImg.complete && thinkImg.naturalWidth > 0) {
        ctx.globalAlpha = thinkProgress;
        ctx.drawImage(thinkImg, 0, 0, width, totalHeight);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [width, totalHeight]);

  return (
    <div
      className={`card-penguin-anchor ${className}`}
      style={{ width, height, overflow: 'visible' }}
      aria-label="Penguin mascot"
    >
      <canvas
        ref={canvasRef}
        style={{
          width,
          height: totalHeight,
          display: 'block',
          marginBottom: -drop,
        }}
      />
    </div>
  );
};
