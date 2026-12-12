import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { SceneV3_01Hook } from "./scenes/SceneV3_01Hook";
import { SceneV3_02Opportunity } from "./scenes/SceneV3_02Opportunity";
import { SceneV3_03Rewards } from "./scenes/SceneV3_03Rewards";
import { SceneV3_04Process } from "./scenes/SceneV3_04Process";
import { SceneV3_05Upcoming } from "./scenes/SceneV3_05Upcoming";
import { SceneV3_06CTA } from "./scenes/SceneV3_06CTA";

const DiagonalSweep: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 12 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, duration], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <AbsoluteFill style={{ clipPath: `polygon(${p}% 0%, 100% 0%, 100% 100%, ${Math.max(0, p - 16)}% 100%)` }}>
      {children}
    </AbsoluteFill>
  );
};

const SlideLeft: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 12 }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, duration], [1080, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}</AbsoluteFill>;
};

const SlideUp: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 12 }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, duration], [1920, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return <AbsoluteFill style={{ transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
};

const SoftScaleFade: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 12 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const scale = interpolate(progress, [0, 1], [1.05, 1]);
  return <AbsoluteFill style={{ opacity: progress, transform: `scale(${scale})` }}>{children}</AbsoluteFill>;
};

const CircleReveal: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 12 }) => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [0, duration], [0, 145], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 50%)` }}>{children}</AbsoluteFill>;
};

export const AngelOneReferralV3: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0516" }}>
      <Audio src={staticFile("audio/master_mix_v2.wav")} />

      {/* Scene 01: 0.00s -> 4.93s (0 -> 148f) */}
      <Sequence from={0} durationInFrames={160}>
        <SceneV3_01Hook />
      </Sequence>

      {/* Scene 02: 4.93s -> 11.10s (148 -> 333f) */}
      <Sequence from={148} durationInFrames={197}>
        <DiagonalSweep duration={12}>
          <SceneV3_02Opportunity />
        </DiagonalSweep>
      </Sequence>

      {/* Scene 03: 11.10s -> 16.24s (333 -> 487f) */}
      <Sequence from={333} durationInFrames={166}>
        <SlideLeft duration={12}>
          <SceneV3_03Rewards />
        </SlideLeft>
      </Sequence>

      {/* Scene 04: 16.24s -> 25.25s (487 -> 758f) */}
      <Sequence from={487} durationInFrames={283}>
        <SlideUp duration={12}>
          <SceneV3_04Process />
        </SlideUp>
      </Sequence>

      {/* Scene 05: 25.25s -> 36.15s (758 -> 1085f) */}
      <Sequence from={758} durationInFrames={339}>
        <SoftScaleFade duration={12}>
          <SceneV3_05Upcoming />
        </SoftScaleFade>
      </Sequence>

      {/* Scene 06: 36.15s -> 45.80s (1085 -> 1374f) */}
      <Sequence from={1085} durationInFrames={289}>
        <CircleReveal duration={12}>
          <SceneV3_06CTA />
        </CircleReveal>
      </Sequence>
    </AbsoluteFill>
  );
};
