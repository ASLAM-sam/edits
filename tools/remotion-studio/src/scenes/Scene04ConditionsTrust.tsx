import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimeCharacter } from "../components/AnimeCharacter";
import { CyberBackdrop } from "../components/CyberBackdrop";
import { MaskedReveal } from "../components/MaskedReveal";

const TRUST_STATEMENTS = [
  { title: "NO GUARANTEED INCOME.", sub: "Subject to eligibility & verified account opening", delay: 148 },
  { title: "NO TRADING INDUCEMENT.", sub: "Never induce clients to trade or generate brokerage", delay: 184 },
  { title: "NO INVESTMENT ADVICE.", sub: "Creators do not give stock or financial advice", delay: 220 },
];

export const Scene04ConditionsTrust: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 328 (global 755 -> 1083)
  const { fps } = useVideoConfig();

  const isTrustPhase = frame >= 140; // Starts cleanly at 29.8s

  const calSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 165 } });
  const warnSpring = spring({ frame: Math.max(0, frame - 54), fps, config: { damping: 15, stiffness: 160 } });
  const dayFill = interpolate(frame, [20, 88], [0, 30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop
        accentColor={isTrustPhase ? "#4F46E5" : "#F59E0B"}
        secondaryColor="#7C3AED"
        speed={isTrustPhase ? 0.55 : 0.9}
        calm={isTrustPhase}
      />

      {/* Phase A: Important Conditions & 30 Days Milestone (0 -> 140f) */}
      {!isTrustPhase && (
        <>
          <AnimeCharacter pose="pose_relaxed.png" enterFrame={0} height={1020} xOffset={-205} yOffset={-10} />

          {/* Left-upper Creator Network Mini Card to balance composition */}
          <div
            style={{
              position: "absolute",
              top: 235,
              left: 52,
              width: 380,
              background: "rgba(19, 12, 36, 0.92)",
              border: "1.5px solid rgba(167, 139, 250, 0.45)",
              borderRadius: 22,
              padding: "20px 22px",
              boxShadow: "0 16px 36px rgba(0,0,0,0.42)",
              opacity: calSpring,
              transform: `translateY(${interpolate(calSpring, [0, 1], [24, 0])}px)`,
            }}
          >
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 16, color: "#C4B5FD", letterSpacing: "0.1em", marginBottom: 12 }}>
              CREATOR NETWORK
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {["YOU (DRA)", "SHARE WITH FRIENDS", "NEW ELIGIBLE CLIENT"].map((node, i) => (
                <div
                  key={node}
                  style={{
                    background: i === 2 ? "rgba(245, 158, 11, 0.16)" : "rgba(139, 92, 246, 0.16)",
                    border: `1px solid ${i === 2 ? "#FBBF24" : "#8B5CF6"}`,
                    borderRadius: 12,
                    padding: "10px 14px",
                    fontFamily: "Inter, sans-serif",
                    fontSize: 20,
                    fontWeight: 800,
                    color: "#FFFFFF",
                  }}
                >
                  {node}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              top: 108,
              left: 58,
              right: 58,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 12,
            }}
          >
            <MaskedReveal enterFrame={0} direction="down">
              <div
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#FCD34D",
                  background: "rgba(245, 158, 11, 0.16)",
                  border: "2px solid rgba(251, 191, 36, 0.5)",
                  padding: "8px 24px",
                  borderRadius: 999,
                }}
              >
                IMPORTANT ELIGIBILITY CONDITION
              </div>
            </MaskedReveal>
          </div>

          {/* Right/Upper-Right 30 DAYS Calendar Card */}
          <div
            style={{
              position: "absolute",
              top: 235,
              right: 52,
              width: 560,
              display: "flex",
              flexDirection: "column",
              gap: 22,
            }}
          >
            <div
              style={{
                transform: `scale(${interpolate(calSpring, [0, 1], [0.85, 1])})`,
                opacity: calSpring,
                background: "rgba(19, 12, 36, 0.95)",
                border: "2px solid #FBBF24",
                borderRadius: 26,
                padding: "28px 28px",
                boxShadow: "0 20px 44px rgba(0,0,0,0.48)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 19, color: "#FDE68A", letterSpacing: "0.1em" }}>
                  ACCOUNT OPENING WINDOW
                </span>
                <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 20, color: "#FBBF24" }}>
                  DAY {Math.round(dayFill)}/30
                </span>
              </div>

              <div
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: 88,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1.02,
                  marginTop: 10,
                }}
              >
                30 <span style={{ color: "#FBBF24" }}>DAYS</span>
              </div>

              {/* Animated calendar progress bar */}
              <div
                style={{
                  height: 12,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.12)",
                  marginTop: 16,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${(dayFill / 30) * 100}%`,
                    background: "linear-gradient(90deg, #F59E0B, #FDE68A)",
                    borderRadius: 999,
                  }}
                />
              </div>

              <div style={{ fontFamily: "Inter, sans-serif", fontSize: 24, fontWeight: 600, color: "#E5E7EB", marginTop: 16, lineHeight: 1.35 }}>
                Referred person must open their account within <strong style={{ color: "#FDE68A" }}>30 days</strong> of lead submission.
              </div>
            </div>

            {/* Warning Panel */}
            <div
              style={{
                transform: `translateY(${interpolate(warnSpring, [0, 1], [40, 0])}px)`,
                opacity: warnSpring,
                background: "rgba(42, 14, 28, 0.94)",
                border: "2px solid #FB7185",
                borderRadius: 22,
                padding: "22px 26px",
                boxShadow: "0 16px 36px rgba(0,0,0,0.45)",
              }}
            >
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 18, color: "#FDA4AF", letterSpacing: "0.1em", marginBottom: 8 }}>
                EXCLUSION RULE
              </div>
              <div style={{ fontFamily: "Inter, sans-serif", fontSize: 27, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.3 }}>
                EXISTING / POTENTIAL ANGEL ONE CLIENTS ARE NOT ELIGIBLE.
              </div>
            </div>
          </div>
        </>
      )}

      {/* Phase B: Trust & Responsibility (140 -> 328f) */}
      {isTrustPhase && (
        <>
          <AnimeCharacter pose="pose_serious.png" enterFrame={140} height={1060} yOffset={-30} calmMode />

          <div
            style={{
              position: "absolute",
              top: 105,
              left: 60,
              right: 60,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <MaskedReveal enterFrame={140} direction="up">
              <div
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#93C5FD",
                }}
              >
                TRUST &amp; RESPONSIBILITY
              </div>
            </MaskedReveal>

            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 16, marginTop: 6 }}>
              {TRUST_STATEMENTS.map((item) => {
                const s = spring({
                  frame: Math.max(0, frame - item.delay),
                  fps,
                  config: { damping: 18, stiffness: 140 },
                });
                return (
                  <div
                    key={item.title}
                    style={{
                      transform: `translateY(${interpolate(s, [0, 1], [34, 0])}px)`,
                      opacity: s,
                      background: "rgba(15, 11, 28, 0.92)",
                      border: "1.5px solid rgba(147, 197, 253, 0.4)",
                      borderLeft: "6px solid #60A5FA",
                      borderRadius: 18,
                      padding: "18px 24px",
                      boxShadow: "0 14px 30px rgba(0,0,0,0.4)",
                    }}
                  >
                    <div style={{ fontFamily: "Inter, sans-serif", fontSize: 30, fontWeight: 900, color: "#FFFFFF" }}>
                      {item.title}
                    </div>
                    <div style={{ fontFamily: "Inter, sans-serif", fontSize: 21, color: "#CBD5E1", marginTop: 4 }}>
                      {item.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
