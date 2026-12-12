import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterAnimationWrapper } from "../../character_master/CharacterAnimationWrapper";
import { LipSyncCue } from "../../character_master/MasterLipSync";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";
import lipsyncRaw from "../../../public/data/lipsync_cues.json";

const CUES = (lipsyncRaw as { mouthCues: LipSyncCue[] }).mouthCues;

export const SceneV3_05Upcoming: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 327 (global 758 -> 1085 / 25.25s -> 36.15s)
  const { fps } = useVideoConfig();

  const isUpcoming = frame >= 135;

  const netSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 140 } });
  const upSpring = spring({ frame: Math.max(0, frame - 140), fps, config: { damping: 15, stiffness: 145 } });

  const camScale = isUpcoming
    ? interpolate(frame, [135, 310], [1.46, 1.56], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })
    : 1.46;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor={isUpcoming ? "#2952FF" : "#8B5CF6"} secondaryColor="#A78BFA" speed={isUpcoming ? 1.15 : 0.9} />

      {!isUpcoming ? (
        <div
          style={{
            position: "absolute",
            top: 118,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <MaskedReveal enterFrame={0} direction="up">
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 60, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.08 }}>
              FRIENDS KO BHI BATAO
            </div>
          </MaskedReveal>

          <div
            style={{
              width: "100%",
              transform: `scale(${interpolate(netSpring, [0, 1], [0.88, 1])})`,
              opacity: netSpring,
              background: "rgba(18, 11, 36, 0.92)",
              border: "2px solid #8B5CF6",
              borderRadius: 24,
              padding: "26px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
              boxShadow: "0 20px 44px rgba(0,0,0,0.45)",
            }}
          >
            {["KHUD REFER", "FRIENDS SHARE", "BOTH BENEFIT*"].map((lbl, i) => (
              <div key={lbl} style={{ textAlign: "center" }}>
                <div
                  style={{
                    width: 68,
                    height: 68,
                    margin: "0 auto 10px",
                    borderRadius: "50%",
                    background: i === 2 ? "#2952FF" : "rgba(139, 92, 246, 0.25)",
                    border: "2px solid #C4B5FD",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#FFFFFF",
                  }}
                >
                  0{i + 1}
                </div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 20, fontWeight: 800, color: "#E9D5FF" }}>
                  {lbl}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            top: 116,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 20,
          }}
        >
          <MaskedReveal enterFrame={136} direction="down">
            <div
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#93C5FD",
                background: "rgba(23, 37, 84, 0.75)",
                border: "1.5px solid #60A5FA",
                padding: "8px 24px",
                borderRadius: 999,
              }}
            >
              YE TOH BAS SHURUWAT HAI
            </div>
          </MaskedReveal>

          <MaskedReveal enterFrame={144} direction="up">
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 60, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.06 }}>
              MORE OPPORTUNITIES
              <span style={{ color: "#C4B5FD", display: "block" }}>COMING SOON</span>
            </div>
          </MaskedReveal>

          <div
            style={{
              width: "100%",
              transform: `scale(${interpolate(upSpring, [0, 1], [0.88, 1])})`,
              opacity: upSpring,
              background: "rgba(18, 11, 36, 0.92)",
              border: "2px solid #60A5FA",
              borderRadius: 22,
              padding: "20px 26px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 25, fontWeight: 800, color: "#F8FAFC" }}>
              Simple Account Opening Rewards*
            </div>
          </div>
        </div>
      )}

      {/* Hero Character: both hands speaking -> optimistic excited shift */}
      <CharacterAnimationWrapper
        preset={isUpcoming ? "reacting" : "explaining"}
        expressionOverride={isUpcoming ? "excited" : "serious_explaining"}
        poseOverride={isUpcoming ? "neutral_pockets" : "explaining_both_hands"}
        viewAngleOverride="front"
        lipSyncCues={CUES}
        sceneStartFrame={758}
        poseStartFrame={isUpcoming ? 135 : 0}
        enterFromOffsetY={46}
        enterFromScale={0.94}
        enterDurationFrames={14}
        scale={camScale}
        x={540}
        y={1925}
      />
    </AbsoluteFill>
  );
};
