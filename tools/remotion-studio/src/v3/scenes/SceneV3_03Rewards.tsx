import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterAnimationWrapper } from "../../character_master/CharacterAnimationWrapper";
import { LipSyncCue } from "../../character_master/MasterLipSync";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";
import lipsyncRaw from "../../../public/data/lipsync_cues.json";

const CUES = (lipsyncRaw as { mouthCues: LipSyncCue[] }).mouthCues;

export const SceneV3_03Rewards: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 154 (global 333 -> 487 / 11.10s -> 16.24s)
  const { fps } = useVideoConfig();

  const isFriendPhase = frame >= 56;

  const s150 = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 165 } });
  const count150 = Math.round(interpolate(frame, [6, 32], [0, 150], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const s100 = spring({ frame: Math.max(0, frame - 64), fps, config: { damping: 14, stiffness: 165 } });
  const count100 = Math.round(interpolate(frame, [68, 106], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const charX = interpolate(frame, [56, 74], [305, 745], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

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

      {/* Reward Card 1: ₹150 */}
      <div
        style={{
          position: "absolute",
          top: 245,
          right: isFriendPhase ? undefined : 48,
          left: isFriendPhase ? 48 : undefined,
          width: 495,
          transform: `scale(${interpolate(s150, [0, 1], [0.82, isFriendPhase ? 0.86 : 1])})`,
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

      {/* Reward Card 2: +₹100 */}
      {isFriendPhase && (
        <div
          style={{
            position: "absolute",
            top: 500,
            left: 48,
            width: 495,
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
            Tere friend ke referral se bonus benefit*
          </div>
        </div>
      )}

      {/* Hero Character: excited wide eyes for ₹150 -> presenting palm toward +₹100 */}
      <CharacterAnimationWrapper
        preset={isFriendPhase ? "presenting" : "reacting"}
        expressionOverride={isFriendPhase ? "smiling" : "excited"}
        poseOverride={isFriendPhase ? "presenting_one_hand" : "neutral_pockets"}
        viewAngleOverride="front"
        lipSyncCues={CUES}
        sceneStartFrame={333}
        poseStartFrame={isFriendPhase ? 56 : 0}
        enterFromOffsetY={46}
        enterFromScale={0.94}
        enterDurationFrames={14}
        scale={1.48}
        x={charX}
        y={1925}
      />
    </AbsoluteFill>
  );
};
