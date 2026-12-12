import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { SceneV2_01Hook } from "./scenes/SceneV2_01Hook";
import { SceneV2_02Opportunity } from "./scenes/SceneV2_02Opportunity";
import { SceneV2_03Rewards } from "./scenes/SceneV2_03Rewards";
import { SceneV2_04Process } from "./scenes/SceneV2_04Process";
import { SceneV2_05Upcoming } from "./scenes/SceneV2_05Upcoming";
import { SceneV2_06CTA } from "./scenes/SceneV2_06CTA";

const DiagonalSweep: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 10 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, duration], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ clipPath: `polygon(${p}% 0%, 100% 0%, 100% 100%, ${Math.max(0, p - 16)}% 100%)` }}>
      {children}
    </AbsoluteFill>
  );
};

const SlideLeft: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 10 }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, duration], [1080, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}</AbsoluteFill>;
};

const SlideUp: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 10 }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, duration], [1920, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
};

const SoftFade: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 10 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const CircleReveal: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 10 }) => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [0, duration], [0, 145], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 50%)` }}>{children}</AbsoluteFill>;
};

export const AngelOneReferralV2: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0516" }}>
      <Audio src={staticFile("audio/master_mix_v2.wav")} />

      {/* Scene 01: 0.00s -> 4.93s (0 -> 148f) */}
      <Sequence from={0} durationInFrames={158}>
        <SceneV2_01Hook />
      </Sequence>

      {/* Scene 02: 4.93s -> 11.10s (148 -> 333f) */}
      <Sequence from={148} durationInFrames={195}>
        <DiagonalSweep duration={10}>
          <SceneV2_02Opportunity />
        </DiagonalSweep>
      </Sequence>

      {/* Scene 03: 11.10s -> 16.24s (333 -> 487f) */}
      <Sequence from={333} durationInFrames={164}>
        <SlideLeft duration={10}>
          <SceneV2_03Rewards />
        </SlideLeft>
      </Sequence>

      {/* Scene 04: 16.24s -> 25.25s (487 -> 758f) */}
      <Sequence from={487} durationInFrames={281}>
        <SlideUp duration={10}>
          <SceneV2_04Process />
        </SlideUp>
      </Sequence>

      {/* Scene 05: 25.25s -> 36.15s (758 -> 1085f) */}
      <Sequence from={758} durationInFrames={337}>
        <SoftFade duration={10}>
          <SceneV2_05Upcoming />
        </SoftFade>
      </Sequence>

      {/* Scene 06: 36.15s -> 45.80s (1085 -> 1374f) */}
      <Sequence from={1085} durationInFrames={289}>
        <CircleReveal duration={10}>
          <SceneV2_06CTA />
        </CircleReveal>
      </Sequence>
    </AbsoluteFill>
  );
};
