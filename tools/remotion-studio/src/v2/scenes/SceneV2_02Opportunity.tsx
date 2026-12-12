import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { RiggedAnimeCharacter } from "../../character/RiggedAnimeCharacter";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";

export const SceneV2_02Opportunity: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 185 (global 148 -> 333 / 4.93s -> 11.10s)
  const { fps } = useVideoConfig();

  // Official Angel One logo appears when narration says "Angel One ka account refer kar" (~7.11s = local frame 65)
  const showLogo = frame >= 64;
  const logoSpring = spring({ frame: Math.max(0, frame - 64), fps, config: { damping: 16, stiffness: 150 } });
  const cardSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 140 } });

  // Character smoothly positioned left-center in waist-up split composition
  const charX = interpolate(
    spring({ frame, fps, config: { damping: 20, stiffness: 110 } }),
    [0, 1],
    [420, 310]
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#2952FF" secondaryColor="#8B5CF6" speed={0.95} />

      {/* Top Kinetic Banner */}
      <div
        style={{
          position: "absolute",
          top: 110,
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
              fontFamily: "Inter, system-ui, sans-serif",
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

      {/* Right-Side Referral Opportunity Cards */}
      <div
        style={{
          position: "absolute",
          top: 470,
          right: 48,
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
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 34, fontWeight: 900, color: "#FFFFFF", marginTop: 8, lineHeight: 1.18 }}>
            Angel One Account Refer Karo
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 21, color: "#CBD5E1", marginTop: 10, lineHeight: 1.35 }}>
            Share with interested friends &amp; earn on verified eligible referrals.
          </div>
        </div>

        {/* Visual Connection Flow: YOU -> FRIEND -> REWARD */}
        <div
          style={{
            background: "rgba(20, 26, 62, 0.88)",
            border: "1.5px solid rgba(96, 165, 250, 0.45)",
            borderRadius: 20,
            padding: "18px 22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 19,
            fontWeight: 800,
            color: "#E0E7FF",
          }}
        >
          <span>YOU</span>
          <span style={{ color: "#60A5FA" }}>→</span>
          <span>FRIEND</span>
          <span style={{ color: "#60A5FA" }}>→</span>
          <span style={{ color: "#93C5FD" }}>REWARD</span>
        </div>
      </div>

      {/* Rigged V2 Character pointing toward the Referral Opportunity cards */}
      <RiggedAnimeCharacter
        expression="confident_smile"
        armPose="point_right"
        sceneStartFrame={148}
        poseStartFrame={0}
        lookX={0.25}
        headTiltDeg={-2}
        scale={1.45}
        x={charX}
        y={1920}
      />
    </AbsoluteFill>
  );
};
