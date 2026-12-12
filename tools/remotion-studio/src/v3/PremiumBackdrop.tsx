import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { PALETTES, ThemePalette, theme } from "../theme";

interface PremiumBackdropProps {
  palette?: ThemePalette;
  /** Optional 0..1 intensity pulse (e.g., on hook, ₹150, ₹100, DM CTA) */
  pulse?: number;
  /** Optional frame offset to sync scan sweep across cuts or loop cleanly */
  loopFrames?: number;
}

interface ParticleSpec {
  id: number;
  xPct: number;
  yStartPct: number;
  speed: number;
  size: number;
  depth: number;
  isCoin: boolean;
  phase: number;
}

const PARTICLES: ParticleSpec[] = Array.from({ length: 48 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898) * 43758.5453;
  const r1 = s1 - Math.floor(s1);
  const s2 = Math.sin((i + 17) * 78.233) * 24634.6345;
  const r2 = s2 - Math.floor(s2);
  const s3 = Math.sin((i + 31) * 39.425) * 19283.1234;
  const r3 = s3 - Math.floor(s3);
  return {
    id: i,
    xPct: 6 + r1 * 88,
    yStartPct: r2 * 100,
    speed: 0.35 + r3 * 0.75,
    size: i % 5 === 0 ? 18 + (r1 * 12) : 4 + r2 * 6,
    depth: 0.4 + r3 * 0.8,
    isCoin: i % 5 === 0, // ~10 subtle rupee coins + 38 fine luminous particles = 48 total
    phase: r2 * Math.PI * 2,
  };
});

export const PremiumBackdrop: React.FC<PremiumBackdropProps> = ({
  palette = theme,
  pulse = 0,
  loopFrames = 1374,
}) => {
  const frame = useCurrentFrame();
  // Periodic smooth angle (divisible cleanly across ~11s cycles and smoothly resets near loop end)
  const loopBlend = interpolate(
    frame,
    [0, 12, loopFrames - 18, loopFrames - 1],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const t = (frame / 30) * loopBlend;

  // 4 slow drifting mesh blobs (zero blue, zero purple)
  const blob1X = 18 + Math.sin(t * 0.38) * 12;
  const blob1Y = 22 + Math.cos(t * 0.31) * 10;
  const blob2X = 80 + Math.cos(t * 0.34) * 10;
  const blob2Y = 38 + Math.sin(t * 0.29) * 12;
  const blob3X = 48 + Math.sin(t * 0.27 + 1.2) * 14;
  const blob3Y = 74 + Math.cos(t * 0.36) * 8;

  // Scanning light sweep every ~4 seconds (120 frames), fades out smoothly on match-cut so f=1373 == f=0
  const sweepProgress = (frame % 120) / 120;
  const sweepY = interpolate(sweepProgress, [0, 0.55, 1], [-18, 118, 118]);
  const sweepOpacity =
    interpolate(sweepProgress, [0, 0.15, 0.48, 0.56, 1], [0, 0.35, 0.28, 0, 0]) * loopBlend;

  const pulseAlpha = Math.min(1, Math.max(0, pulse));
  const noiseSeed = (frame % 6) * 19;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bgBase,
        overflow: "hidden",
      }}
    >
      {/* Rich emerald-to-obsidian radial gradient base */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(110% 80% at 50% 24%, ${palette.bgDeep} 0%, ${palette.bgBase} 78%)`,
        }}
      />

      {/* Drifting procedural gradient mesh blobs */}
      <div
        style={{
          position: "absolute",
          left: `${blob1X}%`,
          top: `${blob1Y}%`,
          width: 780,
          height: 780,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${palette.bgGlowSecondary} 0%, rgba(0,0,0,0) 70%)`,
          filter: "blur(48px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `${blob2X}%`,
          top: `${blob2Y}%`,
          width: 680,
          height: 680,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${palette.bgGlowPrimary} 0%, rgba(0,0,0,0) 70%)`,
          opacity: 0.65 + pulseAlpha * 0.35,
          filter: "blur(56px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `${blob3X}%`,
          top: `${blob3Y}%`,
          width: 760,
          height: 540,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${palette.bgGlowPrimary} 0%, rgba(0,0,0,0) 72%)`,
          opacity: 0.25 + pulseAlpha * 0.35,
          filter: "blur(64px)",
        }}
      />

      {/* Fine perspective architectural grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${palette.gridColor} 1.25px, transparent 1.25px), linear-gradient(90deg, ${palette.gridColor} 1.25px, transparent 1.25px)`,
          backgroundSize: "72px 72px",
          opacity: 0.85,
        }}
      />

      {/* Scanning grid light sweep every 4s */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${sweepY}%`,
          height: 220,
          background: `linear-gradient(180deg, transparent 0%, ${palette.bgGlowPrimary} 50%, transparent 100%)`,
          opacity: sweepOpacity,
          pointerEvents: "none",
        }}
      />

      {/* 48 Floating parallax particles & subtle rupee coins */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {PARTICLES.map((p) => {
          const yRaw = (p.yStartPct - frame * p.speed * 0.22 * loopBlend) % 112;
          const yPct = yRaw < -6 ? yRaw + 112 : yRaw;
          const xDrift = Math.sin(t * 1.1 + p.phase) * 10 * p.depth;
          const rotY = Math.sin(t * 2.2 + p.phase) * 35;

          if (p.isCoin) {
            return (
              <svg
                key={p.id}
                width={p.size}
                height={p.size}
                viewBox="0 0 24 24"
                style={{
                  position: "absolute",
                  left: `${p.xPct}%`,
                  top: `${yPct}%`,
                  opacity: 0.28 + pulseAlpha * 0.18,
                  transform: `translateX(${xDrift}px) perspective(200px) rotateY(${rotY}deg)`,
                }}
              >
                <circle cx="12" cy="12" r="10.5" fill={palette.accentSecondary} fillOpacity="0.22" stroke={palette.accentSecondary} strokeWidth="1.5" />
                <path d="M8 7h8M8 10.5h7M9.5 7c2.5 0 4 1.2 4 3.5S12 14 9.5 14l4.8 5" fill="none" stroke={palette.accentSecondary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            );
          }

          return (
            <div
              key={p.id}
              style={{
                position: "absolute",
                left: `${p.xPct}%`,
                top: `${yPct}%`,
                width: p.size,
                height: p.size,
                borderRadius: "50%",
                backgroundColor: p.id % 2 === 0 ? palette.accentPrimary : palette.accentSecondary,
                opacity: 0.16 + 0.12 * p.depth + pulseAlpha * 0.15,
                transform: `translateX(${xDrift}px)`,
                boxShadow: `0 0 ${Math.round(p.size * 2)}px ${palette.accentPrimary}66`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Dark quiet halo behind character face & shoulders (y ~ 900..1500) so character pops cleanly */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 1120,
          width: 780,
          height: 820,
          transform: "translate(-50%, -45%)",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(3, 8, 7, 0.72) 0%, rgba(3, 8, 7, 0.35) 55%, transparent 80%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pulse burst ring on hook/number/CTA impact */}
      {pulseAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 560,
            width: 960,
            height: 960,
            transform: `translate(-50%, -50%) scale(${0.85 + pulseAlpha * 0.32})`,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${palette.accentPrimary}33 0%, ${palette.accentSecondary}16 38%, transparent 70%)`,
            opacity: pulseAlpha,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle cinema film grain + vignette */}
      <svg
        width="1080"
        height="1920"
        style={{ position: "absolute", inset: 0, opacity: 0.055, pointerEvents: "none", mixBlendMode: "overlay" }}
      >
        <filter id="reel-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed={noiseSeed} stitchTiles="stitch" />
        </filter>
        <rect width="1080" height="1920" filter="url(#reel-grain)" />
      </svg>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(100% 100% at 50% 50%, transparent 56%, rgba(2, 5, 4, 0.72) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
