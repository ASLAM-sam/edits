import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Scene01Hook } from "./scenes/Scene01Hook";
import { Scene02AngelOneDRA } from "./scenes/Scene02AngelOneDRA";
import { Scene03Workflow } from "./scenes/Scene03Workflow";
import { Scene04ConditionsTrust } from "./scenes/Scene04ConditionsTrust";
import { Scene05DashboardCTA } from "./scenes/Scene05DashboardCTA";

// Subtle varied transition wrappers between scenes (never repeating the same transition)
const DiagonalWipeIn: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 12 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, duration], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ clipPath: `polygon(${p}% 0%, 100% 0%, 100% 100%, ${Math.max(0, p - 18)}% 100%)` }}>
      {children}
    </AbsoluteFill>
  );
};

const SlideUpIn: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 12 }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, duration], [1920, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
};

const CalmDissolveIn: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 14 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const IrisExpandIn: React.FC<{ children: React.ReactNode; duration?: number }> = ({ children, duration = 12 }) => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [0, duration], [0, 145], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 50%)` }}>{children}</AbsoluteFill>;
};

export const AngelOneReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0516" }}>
      <Audio src={staticFile("audio/master_mix.wav")} />

      {/* Scene 01: 0.00s -> 7.10s (frames 0 -> 213) */}
      <Sequence from={0} durationInFrames={225}>
        <Scene01Hook />
      </Sequence>

      {/* Scene 02: 7.10s -> 16.10s (frames 213 -> 483) with Diagonal Wipe */}
      <Sequence from={213} durationInFrames={282}>
        <DiagonalWipeIn duration={12}>
          <Scene02AngelOneDRA />
        </DiagonalWipeIn>
      </Sequence>

      {/* Scene 03: 16.10s -> 25.15s (frames 483 -> 755) with Slide Up */}
      <Sequence from={483} durationInFrames={284}>
        <SlideUpIn duration={12}>
          <Scene03Workflow />
        </SlideUpIn>
      </Sequence>

      {/* Scene 04: 25.15s -> 36.10s (frames 755 -> 1083) with Calm Dissolve */}
      <Sequence from={755} durationInFrames={340}>
        <CalmDissolveIn duration={14}>
          <Scene04ConditionsTrust />
        </CalmDissolveIn>
      </Sequence>

      {/* Scene 05: 36.10s -> 47.50s (frames 1083 -> 1425) with Iris Expand */}
      <Sequence from={1083} durationInFrames={342}>
        <IrisExpandIn duration={12}>
          <Scene05DashboardCTA />
        </IrisExpandIn>
      </Sequence>
    </AbsoluteFill>
  );
};
