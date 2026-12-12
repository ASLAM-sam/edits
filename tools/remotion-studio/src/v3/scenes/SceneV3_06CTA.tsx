import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterAnimationWrapper } from "../../character_master/CharacterAnimationWrapper";
import { LipSyncCue } from "../../character_master/MasterLipSync";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";
import lipsyncRaw from "../../../public/data/lipsync_cues.json";

const CUES = (lipsyncRaw as { mouthCues: LipSyncCue[] }).mouthCues;

export const SceneV3_06CTA: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 289 (global 1085 -> 1374 / 36.15s -> 45.80s)
  const { fps } = useVideoConfig();

  const isFinale = frame >= 128;

  const dmCardSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 155 } });
  const dmPingSpring = spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 12, stiffness: 190 } });
  const logoSpring = spring({ frame: Math.max(0, frame - 130), fps, config: { damping: 16, stiffness: 145 } });

  const charX = interpolate(frame, [128, 146], [315, 540], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#2952FF" secondaryColor="#E1306C" speed={0.8} />

      {/* Phase A: Instagram Direct DM ME: REFER */}
      {!isFinale && (
        <div
          style={{
            position: "absolute",
            top: 112,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <MaskedReveal enterFrame={0} direction="up">
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 66, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>
              DM ME: <span style={{ color: "#60A5FA" }}>REFER</span>
            </div>
          </MaskedReveal>

          <div
            style={{
              width: "100%",
              marginTop: 80,
              transform: `scale(${interpolate(dmCardSpring, [0, 1], [0.88, 1])})`,
              opacity: dmCardSpring,
              background: "rgba(18, 12, 34, 0.94)",
              border: "2px solid rgba(196, 181, 253, 0.55)",
              borderRadius: 26,
              padding: "24px 26px",
              boxShadow: "0 22px 50px rgba(0,0,0,0.5)",
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    background: "linear-gradient(135deg, #833AB4, #FD1D1D, #F77737)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13"
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <div style={{ fontFamily: "Inter, sans-serif", fontSize: 25, fontWeight: 800, color: "#FFFFFF" }}>
                    Instagram Direct
                  </div>
                  <div style={{ fontFamily: "Inter, sans-serif", fontSize: 18, color: "#A78BFA" }}>
                    Full details &amp; eligibility check
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 16,
                  color: "#4ADE80",
                  background: "rgba(34, 197, 94, 0.16)",
                  border: "1px solid #22C55E",
                  padding: "6px 14px",
                  borderRadius: 999,
                }}
              >
                ACTIVE
              </span>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <div
                style={{
                  transform: `scale(${interpolate(dmPingSpring, [0, 1], [0.7, 1])})`,
                  opacity: dmPingSpring,
                  background: "linear-gradient(135deg, #2952FF, #7C3AED)",
                  color: "#FFFFFF",
                  fontFamily: "Inter, sans-serif",
                  fontSize: 34,
                  fontWeight: 900,
                  padding: "14px 34px",
                  borderRadius: "24px 24px 6px 24px",
                  boxShadow: "0 12px 30px rgba(41, 82, 255, 0.45)",
                }}
              >
                REFER
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Phase B: Official AngelOne Logo + Reels + Referrals + Final Wave */}
      {isFinale && (
        <div
          style={{
            position: "absolute",
            top: 96,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              transform: `scale(${interpolate(logoSpring, [0, 1], [0.85, 1])})`,
              opacity: logoSpring,
              backgroundColor: "#FFFFFF",
              padding: "14px 36px",
              borderRadius: 20,
              boxShadow: "0 14px 36px rgba(0,0,0,0.45)",
            }}
          >
            <Img src={staticFile("brand/angel-one-logo.png")} style={{ height: 52, width: "auto", display: "block" }} />
          </div>

          <MaskedReveal enterFrame={132} direction="up">
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 56, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.08 }}>
              REELS KE SAATH
              <span style={{ color: "#60A5FA", display: "block" }}>REFERRALS BHI!</span>
            </div>
          </MaskedReveal>

          <MaskedReveal enterFrame={144} direction="up">
            <div
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: 34,
                fontWeight: 900,
                color: "#FFFFFF",
                background: "linear-gradient(135deg, #2952FF, #7C3AED)",
                padding: "12px 36px",
                borderRadius: 16,
                boxShadow: "0 14px 32px rgba(41, 82, 255, 0.4)",
              }}
            >
              DM ME: REFER
            </div>
          </MaskedReveal>
        </div>
      )}

      {/* Hero Character: pointing at DM bubble -> smooth glide to centered goodbye wave */}
      <CharacterAnimationWrapper
        preset={isFinale ? "waving" : "speaking"}
        expressionOverride={isFinale ? "smiling" : "smiling"}
        poseOverride={isFinale ? "waving" : "pointing"}
        viewAngleOverride="front"
        lipSyncCues={CUES}
        sceneStartFrame={1085}
        poseStartFrame={isFinale ? 128 : 0}
        enterFromOffsetY={46}
        enterFromScale={0.94}
        enterDurationFrames={14}
        scale={1.45}
        x={charX}
        y={1925}
      />

      {/* Readable Eligibility & Market Risk Qualification in Mobile Safe Area */}
      <div
        style={{
          position: "absolute",
          bottom: 78,
          left: 48,
          right: 48,
          background: "rgba(9, 5, 18, 0.92)",
          border: "1.5px solid rgba(255, 255, 255, 0.25)",
          borderRadius: 16,
          padding: "14px 20px",
          textAlign: "center",
          fontFamily: "Inter, sans-serif",
          fontSize: 20,
          fontWeight: 600,
          color: "#F3F4F6",
          lineHeight: 1.35,
        }}
      >
        *Subject to Angel One referral eligibility &amp; terms. Rewards are not guaranteed. Investments in securities market are subject to market risks.
      </div>
    </AbsoluteFill>
  );
};
