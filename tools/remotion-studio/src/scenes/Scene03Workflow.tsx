import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimeCharacter } from "../components/AnimeCharacter";
import { CyberBackdrop } from "../components/CyberBackdrop";
import { MaskedReveal } from "../components/MaskedReveal";

const STEPS = [
  { num: "01", title: "REGISTER FOR DRA", sub: "Existing Angel One Client required", start: 42 },
  { num: "02", title: "ACCESS REFERRAL DASHBOARD", sub: "Illustrative DRA workspace preview", start: 68 },
  { num: "03", title: "GET YOUR REFERRAL LINK", sub: "Unique creator tracking link", start: 96 },
  { num: "04", title: "SHARE & OBTAIN CONSENT", sub: "Get explicit consent before sharing details", start: 126 },
  { num: "05", title: "SUBMIT THE LEAD", sub: "Enter interested person's details", start: 162 },
  { num: "06", title: "ACCOUNT OPENING & VERIFICATION", sub: "Handled solely by Angel One", start: 198 },
];

export const Scene03Workflow: React.FC = () => {
  const frame = useCurrentFrame(); // Local frame 0 -> 272 (global 483 -> 755)
  const { fps } = useVideoConfig();

  // Eligibility gate banner (0 -> 45f)
  const eligSpring = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 160 } });
  const checkDraw = interpolate(frame, [16, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Vertical connector line progress through the 6 steps
  const lineProgress = interpolate(frame, [42, 232], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#6D28D9" secondaryColor="#2952FF" speed={0.95} />

      {/* Top Header + Brand Tag */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 56,
          right: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <MaskedReveal enterFrame={0} direction="left">
          <div>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 20, color: "#A78BFA", letterSpacing: "0.14em" }}>
              HOW IT WORKS
            </div>
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 48, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.08 }}>
              6-STEP DRA PROCESS
            </div>
          </div>
        </MaskedReveal>

        <div
          style={{
            background: "#FFFFFF",
            padding: "10px 18px",
            borderRadius: 14,
            boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
          }}
        >
          <Img src={staticFile("brand/angel-one-logo.png")} style={{ height: 34, width: "auto", display: "block" }} />
        </div>
      </div>

      {/* Layered 2D Eligibility Panel */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 56,
          right: 56,
          transform: `perspective(900px) rotateX(${interpolate(eligSpring, [0, 1], [12, 0])}deg) scale(${interpolate(eligSpring, [0, 1], [0.9, 1])})`,
          opacity: eligSpring,
          background: "linear-gradient(135deg, rgba(30, 20, 56, 0.96), rgba(18, 30, 74, 0.96))",
          border: "2px solid #60A5FA",
          borderRadius: 20,
          padding: "18px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 16px 36px rgba(0,0,0,0.45)",
        }}
      >
        <div>
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 17, color: "#93C5FD", letterSpacing: "0.1em" }}>
            ELIGIBILITY REQUIREMENT
          </div>
          <div style={{ fontFamily: "Inter, sans-serif", fontSize: 28, fontWeight: 900, color: "#FFFFFF", marginTop: 2 }}>
            EXISTING ANGEL ONE CLIENT
          </div>
        </div>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: "50%",
            background: "rgba(34, 197, 94, 0.18)",
            border: "2px solid #22C55E",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="#4ADE80"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="24"
              strokeDashoffset={24 * (1 - checkDraw)}
            />
          </svg>
        </div>
      </div>

      {/* Character on Bottom-Left Interacting with Workflow (hand kept fully inside frame) */}
      <AnimeCharacter
        pose={frame < 130 ? "pose_relaxed.png" : "pose_pointing.png"}
        enterFrame={frame < 130 ? 0 : 130}
        height={880}
        xOffset={-215}
        yOffset={-20}
      />

      {/* 6-Step Animated Pipeline (Right/Center Column) */}
      <div
        style={{
          position: "absolute",
          top: 356,
          right: 52,
          width: 635,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* Animated vertical SVG connector line bounded strictly to Steps 01 -> 06 */}
        <svg
          width="24"
          height="690"
          style={{ position: "absolute", left: 28, top: 44, pointerEvents: "none", zIndex: 0 }}
        >
          <line
            x1="12"
            y1="0"
            x2="12"
            y2={640 * lineProgress}
            stroke="#8B5CF6"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>

        {STEPS.map((step, idx) => {
          const s = spring({
            frame: Math.max(0, frame - step.start),
            fps,
            config: { damping: 15, stiffness: 175 },
          });
          const isComplete = frame >= step.start + 18;
          return (
            <div
              key={step.num}
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                alignItems: "center",
                gap: 18,
                transform: `translateX(${interpolate(s, [0, 1], [60, 0])}px)`,
                opacity: s,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: isComplete ? "linear-gradient(135deg, #2952FF, #7C3AED)" : "#1C1333",
                  border: `2px solid ${isComplete ? "#93C5FD" : "#6D28D9"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  flexShrink: 0,
                  boxShadow: isComplete ? "0 0 20px rgba(96, 165, 250, 0.45)" : "none",
                }}
              >
                {isComplete ? "✓" : step.num}
              </div>

              <div
                style={{
                  flex: 1,
                  background: "rgba(18, 11, 34, 0.93)",
                  border: `1.5px solid ${isComplete ? "rgba(96, 165, 250, 0.65)" : "rgba(167, 139, 250, 0.35)"}`,
                  borderRadius: 18,
                  padding: "16px 22px",
                  boxShadow: "0 12px 28px rgba(0,0,0,0.38)",
                }}
              >
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 26, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.15 }}>
                  {step.title}
                </div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 19, fontWeight: 500, color: "#C4B5FD", marginTop: 4 }}>
                  {step.sub}
                </div>
              </div>
            </div>
          );
        })}

        {/* Illustrative UI note */}
        <div
          style={{
            marginTop: 4,
            textAlign: "right",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 17,
            color: "#9CA3AF",
            letterSpacing: "0.06em",
          }}
        >
          * WORKFLOW ILLUSTRATION · OFFICIAL TERMS AT ANGELONE.IN/DRA
        </div>
      </div>
    </AbsoluteFill>
  );
};
