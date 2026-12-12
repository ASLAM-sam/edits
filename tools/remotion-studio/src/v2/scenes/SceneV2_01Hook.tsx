import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { RiggedAnimeCharacter } from "../../character/RiggedAnimeCharacter";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";

export const SceneV2_01Hook: React.FC = () => {
  const frame = useCurrentFrame(); // 0 -> 148 (0.00s -> 4.93s)
  const { fps } = useVideoConfig();

  // 0..27f (0.00-0.90s): casually scrolling phone looking down
  // 28..62f (0.94-2.06s): "Sun bhai!" -> looks directly at camera, playful surprised
  // 63..148f (2.10-4.93s): "Paisa kamana hai ya bas din bhar phone pe reels hi scroll karta rahega?" -> teasing raised eyebrow, leans in
  const phase: "scroll" | "sun_bhai" | "question" =
    frame < 28 ? "scroll" : frame < 63 ? "sun_bhai" : "question";

  // Smooth controlled camera push-in on the money question (no jitter)
  const pushIn = interpolate(frame, [28, 42, 63, 120], [1.48, 1.58, 1.62, 1.70], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headTilt =
    phase === "scroll"
      ? 4
      : interpolate(
          spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 20, stiffness: 120 } }),
          [0, 1],
          [4, phase === "question" ? -2.5 : 0]
        );

  const lookY = phase === "scroll" ? 0.85 : 0;
  const lookX = phase === "question" ? 0.15 : 0;

  // Floating scrolling reel cards in background
  const feedOffset = -(frame * 3.8) % 360;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#8B5CF6" secondaryColor="#2952FF" speed={0.85} />

      {/* Subtle floating reel cards on left & right edges */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "space-between",
          padding: "240px 36px",
          opacity: phase === "scroll" ? 0.35 : 0.18,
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

      {/* Rigged V2 Character (large, well-framed in center-bottom, face comfortably clear) */}
      <RiggedAnimeCharacter
        expression={
          phase === "scroll"
            ? "informative"
            : phase === "sun_bhai"
              ? "playful_surprised"
              : "teasing_brow"
        }
        armPose={phase === "scroll" ? "scroll_phone" : "gesture_open"}
        poseStartFrame={phase === "scroll" ? 0 : 28}
        lookX={lookX}
        lookY={lookY}
        headTiltDeg={headTilt}
        scale={pushIn}
        x={540}
        y={1920}
      />

      {/* Top Safe-Area Kinetic Typography (never covers eyes or mouth!) */}
      <div
        style={{
          position: "absolute",
          top: 120,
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
                fontSize: 82,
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
                fontSize: 66,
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
