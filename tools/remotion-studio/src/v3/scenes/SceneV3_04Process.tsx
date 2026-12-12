import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterAnimationWrapper } from "../../character_master/CharacterAnimationWrapper";
import { LipSyncCue } from "../../character_master/MasterLipSync";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";
import lipsyncRaw from "../../../public/data/lipsync_cues.json";

const CUES = (lipsyncRaw as { mouthCues: LipSyncCue[] }).mouthCues;

const PROCESS_STEPS = [
  { num: "01", title: "REFER", desc: "Interested friend ko referral share karo", start: 34 },
  { num: "02", title: "ACCOUNT OPENING", desc: "Friend account opening process complete kare", start: 78 },
  { num: "03", title: "ELIGIBILITY CHECK", desc: "Verification complete hone par eligible reward", start: 132 },
];

export const SceneV3_04Process: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 271 (global 487 -> 758 / 16.24s -> 25.25s)
  const { fps } = useVideoConfig();

  const lineProg = interpolate(frame, [34, 168], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const isExplain = frame >= 126;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#6D28D9" secondaryColor="#2952FF" speed={0.8} />

      {/* Top Title */}
      <div style={{ position: "absolute", top: 102, left: 56, right: 56 }}>
        <MaskedReveal enterFrame={0} direction="left">
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 20, color: "#A78BFA", letterSpacing: "0.14em" }}>
            HOW IT WORKS
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 54, fontWeight: 900, color: "#FFFFFF", marginTop: 4 }}>
            SIMPLE 3-STEP PROCESS
          </div>
        </MaskedReveal>
      </div>

      {/* Connected 3-Step Animated Cards cleanly positioned above head zone */}
      <div
        style={{
          position: "absolute",
          top: 254,
          right: 48,
          left: 56,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <svg width="24" height="360" style={{ position: "absolute", left: 26, top: 38, pointerEvents: "none", zIndex: 0 }}>
          <line x1="12" y1="0" x2="12" y2={330 * lineProg} stroke="#60A5FA" strokeWidth="5" strokeLinecap="round" />
        </svg>

        {PROCESS_STEPS.map((st) => {
          const s = spring({ frame: Math.max(0, frame - st.start), fps, config: { damping: 16, stiffness: 155 } });
          const done = frame >= st.start + 24;
          return (
            <div
              key={st.num}
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                alignItems: "center",
                gap: 18,
                transform: `translateX(${interpolate(s, [0, 1], [50, 0])}px)`,
                opacity: s,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: done ? "linear-gradient(135deg, #2952FF, #8B5CF6)" : "#1A1130",
                  border: `2px solid ${done ? "#93C5FD" : "#7C3AED"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  flexShrink: 0,
                }}
              >
                {done ? "✓" : st.num}
              </div>

              <div
                style={{
                  flex: 1,
                  background: "rgba(18, 11, 34, 0.94)",
                  border: `2px solid ${done ? "#60A5FA" : "rgba(167, 139, 250, 0.4)"}`,
                  borderRadius: 20,
                  padding: "18px 22px",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.4)",
                }}
              >
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>
                  {st.title}
                </div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 20, color: "#CBD5E1", marginTop: 4 }}>
                  {st.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hero Character holding phone -> transitions bottom-up into both-hands explaining */}
      <CharacterAnimationWrapper
        preset={isExplain ? "explaining" : "speaking"}
        expressionOverride={isExplain ? "serious_explaining" : "smiling"}
        poseOverride={isExplain ? "explaining_both_hands" : "phone_holding"}
        viewAngleOverride="front"
        lipSyncCues={CUES}
        sceneStartFrame={487}
        poseStartFrame={isExplain ? 126 : 0}
        enterFromOffsetY={50}
        enterFromScale={0.94}
        enterDurationFrames={14}
        scale={1.45}
        x={540}
        y={1925}
      />
    </AbsoluteFill>
  );
};
