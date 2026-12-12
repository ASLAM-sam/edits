import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterAnimationWrapper } from "../../character_master/CharacterAnimationWrapper";
import { LipSyncCue } from "../../character_master/MasterLipSync";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";
import lipsyncRaw from "../../../public/data/lipsync_cues.json";

const CUES = (lipsyncRaw as { mouthCues: LipSyncCue[] }).mouthCues;

export const SceneV3_02Opportunity: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 185 (global 148 -> 333 / 4.93s -> 11.10s)
  const { fps } = useVideoConfig();

  const showLogo = frame >= 64;
  const logoSpring = spring({ frame: Math.max(0, frame - 64), fps, config: { damping: 16, stiffness: 150 } });
  const cardSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 140 } });

  const charX = interpolate(frame, [0, 18], [410, 310], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#2952FF" secondaryColor="#8B5CF6" speed={0.95} />

      {/* Top Kinetic Banner & Official Angel One Logo */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <MaskedReveal enterFrame={4} direction="up">
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 72,
              fontWeight: 900,
              letterSpacing: "-0.025em",
              color: "#FFFFFF",
              textAlign: "center",
            }}
          >
            REFER &amp; EARN
          </div>
        </MaskedReveal>

        {showLogo && (
          <div
            style={{
              transform: `scale(${interpolate(logoSpring, [0, 1], [0.82, 1])})`,
              opacity: logoSpring,
              backgroundColor: "#FFFFFF",
              padding: "18px 42px",
              borderRadius: 22,
              boxShadow: "0 18px 44px rgba(8, 3, 24, 0.55)",
              border: "3px solid rgba(41, 82, 255, 0.25)",
            }}
          >
            <Img
              src={staticFile("brand/angel-one-logo.png")}
              style={{ height: 64, width: "auto", display: "block" }}
            />
          </div>
        )}
      </div>

      {/* Right-Side Referral Opportunity Card */}
      <div
        style={{
          position: "absolute",
          top: 470,
          right: 44,
          width: 470,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          transform: `translateX(${interpolate(cardSpring, [0, 1], [60, 0])}px)`,
          opacity: cardSpring,
        }}
      >
        <div
          style={{
            background: "rgba(18, 11, 36, 0.92)",
            border: "2px solid rgba(139, 92, 246, 0.55)",
            borderRadius: 24,
            padding: "24px 26px",
            boxShadow: "0 20px 44px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 18, color: "#A78BFA", letterSpacing: "0.12em" }}>
            SIMPLE OPPORTUNITY
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 34, fontWeight: 900, color: "#FFFFFF", marginTop: 8, lineHeight: 1.15 }}>
            Angel One Account Refer Karo
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 22, color: "#CBD5E1", marginTop: 10, lineHeight: 1.35 }}>
            Har successful eligible referral pe rewards earn karne ka mauka.*
          </div>
        </div>
      </div>

      {/* Hero Character sliding bottom-up & pointing to Angel One card */}
      <CharacterAnimationWrapper
        preset={showLogo ? "speaking" : "presenting"}
        expressionOverride={showLogo ? "smiling" : "neutral"}
        poseOverride={showLogo ? "pointing" : "neutral_pockets"}
        viewAngleOverride="front"
        lipSyncCues={CUES}
        sceneStartFrame={148}
        poseStartFrame={showLogo ? 64 : 0}
        enterFromOffsetY={50}
        enterFromScale={0.94}
        enterDurationFrames={14}
        scale={1.48}
        x={charX}
        y={1925}
      />
    </AbsoluteFill>
  );
};
