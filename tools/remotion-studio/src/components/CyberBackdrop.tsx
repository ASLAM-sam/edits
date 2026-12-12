import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

interface CyberBackdropProps {
  accentColor?: string;
  secondaryColor?: string;
  speed?: number;
  calm?: boolean;
}

const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  x: ((i * 137) % 960) + 60,
  yStart: ((i * 211) % 1800) + 60,
  size: (i % 3) * 3 + 4,
  speed: (i % 4) * 0.6 + 0.8,
  alpha: 0.14 + (i % 3) * 0.06,
}));

export const CyberBackdrop: React.FC<CyberBackdropProps> = ({
  accentColor = "#7C3AED",
  secondaryColor = "#2952FF",
  speed = 1,
  calm = false,
}) => {
  const frame = useCurrentFrame();
  const gridShift = (frame * 1.4 * speed) % 90;
  const orbShift = Math.sin(frame * 0.03) * 35;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 24%, #2B1254 0%, #160A2E 52%, #0B0516 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Ambient Depth Orbs */}
      <div
        style={{
          position: "absolute",
          top: 120 + orbShift,
          left: -140,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accentColor}38 0%, transparent 70%)`,
          filter: "blur(30px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 180 - orbShift,
          right: -160,
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${secondaryColor}2E 0%, transparent 70%)`,
          filter: "blur(36px)",
        }}
      />

      {/* Parallax Perspective Digital Grid */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          backgroundImage: `
            linear-gradient(to right, rgba(167, 139, 250, ${calm ? 0.045 : 0.075}) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(167, 139, 250, ${calm ? 0.045 : 0.075}) 1px, transparent 1px)
          `,
          backgroundSize: "90px 90px",
          transform: `translateY(${gridShift}px) perspective(900px) rotateX(${calm ? 8 : 16}deg)`,
          opacity: 0.75,
        }}
      />

      {/* Controlled Subtle Floating Particles */}
      {PARTICLES.map((p) => {
        const y = ((p.yStart - frame * p.speed * (calm ? 0.45 : 1.1)) % 1980 + 1980) % 1980 - 30;
        const opacity = interpolate(y, [0, 200, 1700, 1950], [0, p.alpha, p.alpha, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: p.x,
              top: y,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              backgroundColor: p.id % 2 === 0 ? "#C4B5FD" : "#60A5FA",
              opacity,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
