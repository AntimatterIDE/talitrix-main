"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Bottom CTA glow.
 *
 * The glow used to be three SVG shapes, each run through an animated
 * feGaussianBlur (stdDeviation 50-100). Safari re-rasterizes SVG filters on the
 * CPU every time the filtered group changes, and these groups move on every
 * animation frame, which dropped WebKit to ~4 fps at the bottom of the page and
 * made scrolling back up feel stuck.
 *
 * Each shape is now a pre-blurred image (rendered once from the original SVG,
 * filters included) that is only moved and faded with CSS transforms/opacity,
 * which the compositor handles on the GPU. The motion below is the same math as
 * the original SVG version.
 */

const VIEWBOX_WIDTH = 1793;
const VIEWBOX_HEIGHT = 717;

type Layer = {
  src: string;
  ref: RefObject<HTMLImageElement | null>;
};

export default function AnimatedGlowShape() {
  const layer1Ref = useRef<HTMLImageElement | null>(null);
  const layer2Ref = useRef<HTMLImageElement | null>(null);
  const layer3Ref = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let frameId = 0;
    const start = performance.now();

    // SVG user-unit translation -> percentage of the image box, so the motion
    // scales with the rendered size exactly like the SVG viewBox did.
    const apply = (
      el: HTMLImageElement | null,
      x: number,
      y: number,
      scale: number,
      opacity: number,
    ) => {
      if (!el) return;
      const tx = (x / VIEWBOX_WIDTH) * 100;
      const ty = (y / VIEWBOX_HEIGHT) * 100;
      el.style.transform = "translate(" + tx + "%, " + ty + "%) scale(" + scale + ")";
      el.style.opacity = String(opacity);
    };

    const animate = (now: number) => {
      const t = (now - start) * 0.003;

      apply(
        layer1Ref.current,
        Math.sin(t * 0.45) * 60,
        Math.cos(t * 0.35) * 30,
        1 + Math.sin(t * 0.4) * 0.025,
        0.9 + Math.sin(t * 0.8) * 0.08,
      );

      apply(
        layer2Ref.current,
        Math.sin(t * 0.6 + 1.2) * 90,
        Math.cos(t * 0.45 + 0.5) * 35,
        1 + Math.sin(t * 0.55 + 1) * 0.035,
        0.82 + Math.sin(t * 0.9 + 0.4) * 0.1,
      );

      apply(
        layer3Ref.current,
        Math.sin(t * 0.38 + 2.3) * 28,
        Math.cos(t * 0.3 + 1.8) * 14,
        1 + Math.sin(t * 0.42 + 1.7) * 0.02,
        0.92 + Math.sin(t * 0.7 + 2) * 0.06,
      );

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, []);

  const layers: Layer[] = [
    { src: "/glow/cta-glow-1.webp", ref: layer1Ref },
    { src: "/glow/cta-glow-2.webp", ref: layer2Ref },
    { src: "/glow/cta-glow-3.webp", ref: layer3Ref },
  ];

  return (
    <div className="absolute inset-x-0 bottom-0 h-[85vh] overflow-hidden pointer-events-none scale-x-150 scale-y-50 sm:scale-100 origin-bottom">
      <div
        aria-hidden
        className="absolute bottom-[-6%] left-1/2 h-full w-[120%] -translate-x-1/2"
      >
        {layers.map((layer) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={layer.src}
            ref={layer.ref}
            src={layer.src}
            alt=""
            draggable={false}
            decoding="async"
            className="absolute inset-0 h-full w-full max-w-none select-none"
            // SVG scale() on a group is relative to the user-space origin (0, 0).
            style={{ transformOrigin: "0 0" }}
          />
        ))}
      </div>
    </div>
  );
}
