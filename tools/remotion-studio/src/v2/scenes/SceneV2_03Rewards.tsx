import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { RiggedAnimeCharacter } from "../../character/RiggedAnimeCharacter";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";

export const SceneV2_03Rewards: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 154 (global 333 -> 487 / 11.10s -> 16.24s)
  const { fps } = useVideoConfig();

  // Phase A (0 -> 56f): ₹150 reward ("kama sakta hai 150 rupaye!")
  // Phase B (56 -> 154f): ₹100 friend referral ("Aur tere friend ke referral se bhi 100 rupaye ka bonus!")
  const isFriendPhase = frame >= 56;

  const s150 = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 165 } });
  const count150 = Math.round(interpolate(frame, [6, 32], [0, 150], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const s100 = spring({ frame: Math.max(0, frame - 66), fps, config: { damping: 14, stiffness: 165 } });
  const count100 = Math.round(interpolate(frame, [70, 108], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  // Character shifts weight cleanly between the two reward beats
  const charX = interpolate(
    spring({ frame: Math.max(0, frame - 56), fps, config: { damping: 20, stiffness: 115 } }),
    [0, 1],
    [320, 740]
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor={isFriendPhase ? "#7C3AED" : "#2952FF"} secondaryColor="#10B981" speed={1.0} />

      {/* Top Headline */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 56,
          right: 56,
          textAlign: "center",
        }}
      >
        <MaskedReveal enterFrame={0} direction="up">
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 54, fontWeight: 900, color: "#FFFFFF" }}>
            {isFriendPhase ? "FRIENDS KO BHI BATAO" : "ELIGIBLE REFERRAL REWARD"}
          </div>
        </MaskedReveal>
      </div>

      {/* Reward Card 1: ₹150 (Right side in Phase A, fades/lifts neatly in Phase B) */}
      <div
        style={{
          position: "absolute",
          top: 250,
          right: isFriendPhase ? undefined : 52,
          left: isFriendPhase ? 52 : undefined,
          width: 500,
          transform: `scale(${interpolate(s150, [0, 1], [0.82, isFriendPhase ? 0.88 : 1])})`,
          opacity: s150,
          background: "linear-gradient(135deg, #162454, #1C1338)",
          border: "2.5px solid #60A5FA",
          borderRadius: 26,
          padding: "26px 28px",
          boxShadow: "0 20px 48px rgba(41, 82, 255, 0.35)",
        }}
      >
        <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 18, color: "#93C5FD", letterSpacing: "0.1em" }}>
          ₹150 / ELIGIBLE REFERRAL
        </div>
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 96, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.02, marginTop: 6 }}>
          ₹{count150}
        </div>
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 20, color: "#CBD5E1", marginTop: 8 }}>
          Har successful eligible referral par*
        </div>
      </div>

      {/* Reward Card 2: +₹100 Friend Referral Benefit (Left side in Phase B) */}
      {isFriendPhase && (
        <div
          style={{
            position: "absolute",
            top: 520,
            left: 52,
            width: 500,
            transform: `scale(${interpolate(s100, [0, 1], [0.8, 1])})`,
            opacity: s100,
            background: "linear-gradient(135deg, #2C1554, #43187A)",
            border: "2.5px solid #C4B5FD",
            borderRadius: 26,
            padding: "26px 28px",
            boxShadow: "0 22px 48px rgba(139, 92, 246, 0.38)",
          }}
        >
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 18, color: "#DDD6FE", letterSpacing: "0.1em" }}>
            ₹100 REFERRAL BENEFIT
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 88, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.02, marginTop: 6 }}>
            +₹{count100}
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 20, color: "#E9D5FF", marginTop: 8 }}>
            Friend ke referral se extra bonus*
          </div>
        </div>
      )}

      {/* Qualification note (zIndex 20 so always clearly legible above pants edge) */}
      <div
        style={{
          position: "absolute",
          bottom: 105,
          left: 56,
          right: 56,
          zIndex: 20,
          textAlign: "center",
          fontFamily: "Inter, sans-serif",
          fontSize: 20,
          fontWeight: 600,
          color: "#E2E8F0",
          background: "rgba(10, 6, 22, 0.90)",
          border: "1px solid rgba(167, 139, 250, 0.35)",
          padding: "10px 18px",
          borderRadius: 14,
        }}
      >
        *Subject to eligibility verification &amp; official Angel One referral terms.
      </div>

      {/* Character reacting with Excited -> Happy Surprised */}
      <RiggedAnimeCharacter
        expression={isFriendPhase ? "happy_surprised" : "excited"}
        armPose={isFriendPhase ? "gesture_open" : "point_right"}
        sceneStartFrame={333}
        poseStartFrame={isFriendPhase ? 56 : 0}
        lookX={isFriendPhase ? -0.5 : 0.45}
        headTiltDeg={isFriendPhase ? 3 : -3}
        scale={1.48}
        x={charX}
        y={1870}
      />
    </AbsoluteFill>
  );
};
