import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import envelopeData from "../../public/data/voice_envelope.json";

const ENVELOPE: number[] = envelopeData.frames;

export type CharacterPose =
  | "pose_scroll.png"
  | "pose_surprised.png"
  | "pose_pointing.png"
  | "pose_explaining.png"
  | "pose_three_quarter.png"
  | "pose_serious.png"
  | "pose_confident.png"
  | "pose_relaxed.png";

interface AnimeCharacterProps {
  pose: CharacterPose;
  enterFrame?: number;
  height?: number;
  xOffset?: number;
  yOffset?: number;
  flipX?: boolean;
  calmMode?: boolean;
  style?: React.CSSProperties;
}

export const AnimeCharacter: React.FC<AnimeCharacterProps> = ({
  pose,
  enterFrame = 0,
  height = 1120,
  xOffset = 0,
  yOffset = 0,
  flipX = false,
  calmMode = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - enterFrame);

  const voiceEnergy = ENVELOPE[Math.min(frame, ENVELOPE.length - 1)] ?? 0;

  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.9 },
  });

  // Natural continuous breathing + voice-driven subtle speaking bob & tilt
  const breath = Math.sin(frame * 0.08) * (calmMode ? 3 : 6);
  const voiceBob = -voiceEnergy * (calmMode ? 3 : 8);
  const voiceTilt = Math.sin(frame * 0.25) * voiceEnergy * (calmMode ? 0.6 : 1.5);
  const breathScale = 1 + Math.sin(frame * 0.08) * 0.008 + voiceEnergy * 0.014;

  const enterY = interpolate(entrance, [0, 1], [60, 0]);
  const enterOpacity = interpolate(entrance, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        bottom: -20 + yOffset,
        left: "50%",
        transform: `translateX(calc(-50% + ${xOffset}px)) translateY(${enterY + breath + voiceBob}px) rotate(${voiceTilt}deg) scale(${breathScale}) scaleX(${flipX ? -1 : 1})`,
        transformOrigin: "bottom center",
        opacity: enterOpacity,
        pointerEvents: "none",
        filter: `drop-shadow(0 18px 36px rgba(10, 4, 24, 0.65))`,
        ...style,
      }}
    >
      <Img
        src={staticFile(`character/${pose}`)}
        style={{
          height,
          width: "auto",
          display: "block",
        }}
      />
    </div>
  );
};
