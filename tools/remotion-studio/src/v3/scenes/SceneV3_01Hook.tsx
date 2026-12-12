import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
import { CharacterAnimationWrapper } from "../../character_master/CharacterAnimationWrapper";
import { LipSyncCue } from "../../character_master/MasterLipSync";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";
import lipsyncRaw from "../../../public/data/lipsync_cues.json";

const CUES = (lipsyncRaw as { mouthCues: LipSyncCue[] }).mouthCues;

export const SceneV3_01Hook: React.FC = () => {
  const frame = useCurrentFrame(); // 0 -> 148 (0.00s -> 4.93s)

  const phase: "scroll" | "sun_bhai" | "question" =
    frame < 28 ? "scroll" : frame < 63 ? "sun_bhai" : "question";

  const pushIn = interpolate(frame, [28, 44, 63, 126], [1.48, 1.56, 1.58, 1.66], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const headTilt =
    phase === "scroll"
      ? 3
      : interpolate(frame, [28, 42], [3, phase === "question" ? -2.5 : 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });

  const feedOffset = -(frame * 3.8) % 360;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#8B5CF6" secondaryColor="#2952FF" speed={0.85} />

      {/* Floating reel feed columns */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "space-between",
          padding: "240px 36px",
          opacity: phase === "scroll" ? 0.34 : 0.16,
          pointerEvents: "none",
        }}
      >
        {[0, 1].map((col) => (
          <div
            key={col}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 24,
              transform: `translateY(${feedOffset + (col === 1 ? -140 : 0)}px)`,
            }}
          >
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                style={{
                  width: 185,
                  height: 310,
                  borderRadius: 22,
                  border: "2px solid rgba(167, 139, 250, 0.38)",
                  background: "rgba(25, 13, 48, 0.65)",
                  padding: 16,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  gap: 8,
                }}
              >
                <div style={{ width: "75%", height: 10, borderRadius: 5, background: "rgba(255,255,255,0.25)" }} />
                <div style={{ width: "45%", height: 8, borderRadius: 4, background: "rgba(167,139,250,0.4)" }} />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Permanent Hero Character with smooth bottom-up reveal & pose transitions */}
      <CharacterAnimationWrapper
        preset={phase === "scroll" ? "phone_scroll" : "speaking"}
        expressionOverride={
          phase === "scroll"
            ? "relaxed_half_lidded"
            : phase === "sun_bhai"
              ? "surprised"
              : "confused"
        }
        poseOverride={phase === "scroll" ? "looking_phone" : "neutral_pockets"}
        lipSyncCues={CUES}
        sceneStartFrame={0}
        poseStartFrame={phase === "scroll" ? 0 : phase === "sun_bhai" ? 28 : 63}
        headTiltDeg={headTilt}
        enterFromOffsetY={56}
        enterFromScale={0.92}
        enterDurationFrames={14}
        scale={pushIn}
        x={540}
        y={1925}
      />

      {/* Top Safe-Area Kinetic Typography */}
      <div
        style={{
          position: "absolute",
          top: 118,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 16,
        }}
      >
        {frame >= 2 && (
          <MaskedReveal enterFrame={2} distance={48} direction="up">
            <div
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: 84,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                color: "#FFFFFF",
                textShadow: "0 8px 28px rgba(0,0,0,0.55)",
              }}
            >
              SUN BHAI!
            </div>
          </MaskedReveal>
        )}

        {frame >= 38 && (
          <MaskedReveal enterFrame={38} direction="up">
            <div
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: 64,
                fontWeight: 900,
                lineHeight: 1.06,
                color: "#0D061A",
                backgroundColor: "#C4B5FD",
                padding: "12px 32px",
                borderRadius: 18,
                boxShadow: "0 14px 36px rgba(139, 92, 246, 0.42)",
              }}
            >
              PAISA KAMANA HAI?
            </div>
          </MaskedReveal>
        )}

        {frame >= 88 && (
          <MaskedReveal enterFrame={88} direction="down">
            <div
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: "#E9D5FF",
                background: "rgba(18, 10, 36, 0.88)",
                border: "1.5px solid rgba(167, 139, 250, 0.5)",
                padding: "8px 22px",
                borderRadius: 999,
              }}
            >
              SIRF REELS SCROLL KARTE RAHOGE?
            </div>
          </MaskedReveal>
        )}
      </div>
    </AbsoluteFill>
  );
};
