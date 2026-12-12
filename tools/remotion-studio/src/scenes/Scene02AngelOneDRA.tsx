import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimeCharacter } from "../components/AnimeCharacter";
import { CyberBackdrop } from "../components/CyberBackdrop";
import { MaskedReveal } from "../components/MaskedReveal";

export const Scene02AngelOneDRA: React.FC = () => {
  const frame = useCurrentFrame(); // Local frame 0 -> 270 (global 213 -> 483)
  const { fps } = useVideoConfig();

  // Official Angel One logo reveal at frame 5 (global 218 / 7.26s)
  const logoSpring = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 160 } });

  // Flow nodes: CREATOR -> REFERRAL -> INTERESTED PERSON (starts earlier at frame 24 so zero mid-frame gap)
  const flowProg = interpolate(frame, [24, 96], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Word-synced reward cards: ₹150 at local frame 126 (11.3s), +₹100 at local frame 222 (14.5s)
  const card150Spring = spring({ frame: Math.max(0, frame - 122), fps, config: { damping: 13, stiffness: 170 } });
  const card100Spring = spring({ frame: Math.max(0, frame - 218), fps, config: { damping: 13, stiffness: 170 } });

  // Subtle camera drift
  const bgScale = interpolate(frame, [0, 270], [1.02, 1.06]);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor="#2952FF" secondaryColor="#7C3AED" speed={1.1} />

      <AbsoluteFill style={{ transform: `scale(${bgScale})` }}>
        {/* Character positioned left-lower so right/top holds logo + flow + cards cleanly */}
        <AnimeCharacter pose="pose_pointing.png" enterFrame={0} height={1060} xOffset={-190} yOffset={-10} />

        {/* Top Official Angel One Logo & Title Reveal */}
        <div
          style={{
            position: "absolute",
            top: 110,
            left: 58,
            right: 58,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              transform: `scale(${interpolate(logoSpring, [0, 1], [0.82, 1])})`,
              opacity: logoSpring,
              backgroundColor: "#FFFFFF",
              padding: "20px 44px",
              borderRadius: 24,
              boxShadow: "0 18px 44px rgba(10, 4, 28, 0.55)",
              border: "3px solid rgba(41, 82, 255, 0.3)",
            }}
          >
            <Img
              src={staticFile("brand/angel-one-logo.png")}
              style={{ height: 68, width: "auto", display: "block" }}
            />
          </div>

          <MaskedReveal enterFrame={12} direction="up">
            <div
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: 52,
                fontWeight: 900,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textAlign: "center",
              }}
            >
              DRA PROGRAMME
            </div>
          </MaskedReveal>

          <MaskedReveal enterFrame={22} direction="up">
            <div
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#C4B5FD",
                background: "rgba(25, 13, 50, 0.9)",
                border: "1px solid rgba(167, 139, 250, 0.45)",
                padding: "8px 22px",
                borderRadius: 999,
              }}
            >
              FOR SOCIAL MEDIA CREATORS
            </div>
          </MaskedReveal>
        </div>

        {/* Right-Side Layered UI Cards */}
        <div
          style={{
            position: "absolute",
            top: 430,
            right: 52,
            width: 520,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {/* Animated Flow Card: CREATOR -> REFERRAL -> INTERESTED PERSON */}
          <div
            style={{
              background: "rgba(20, 11, 38, 0.92)",
              border: "2px solid rgba(139, 92, 246, 0.5)",
              borderRadius: 24,
              padding: "22px 24px",
              boxShadow: "0 20px 48px rgba(0,0,0,0.45)",
              opacity: interpolate(flowProg, [0, 0.25], [0, 1], { extrapolateRight: "clamp" }),
              transform: `translateX(${interpolate(flowProg, [0, 0.4], [50, 0], { extrapolateRight: "clamp" })}px)`,
            }}
          >
            <div
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 18,
                letterSpacing: "0.14em",
                color: "#A78BFA",
                marginBottom: 14,
              }}
            >
              CREATOR REFERRAL FLOW
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {["CREATOR", "REFERRAL", "INTERESTED PERSON"].map((stepLabel, idx) => {
                const stepOn = flowProg > idx * 0.28;
                return (
                  <React.Fragment key={stepLabel}>
                    <div
                      style={{
                        background: stepOn ? "rgba(41, 82, 255, 0.22)" : "rgba(255,255,255,0.04)",
                        border: `1.5px solid ${stepOn ? "#60A5FA" : "rgba(255,255,255,0.1)"}`,
                        borderRadius: 14,
                        padding: "12px 18px",
                        fontFamily: "Inter, sans-serif",
                        fontSize: 24,
                        fontWeight: 800,
                        color: stepOn ? "#FFFFFF" : "#6B647A",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span>{stepLabel}</span>
                      <span style={{ color: "#60A5FA", fontSize: 20 }}>0{idx + 1}</span>
                    </div>
                    {idx < 2 && (
                      <div style={{ display: "flex", justifyContent: "center", height: 18 }}>
                        <div
                          style={{
                            width: 3,
                            height: "100%",
                            background: flowProg > idx * 0.3 + 0.15 ? "#8B5CF6" : "rgba(255,255,255,0.1)",
                          }}
                        />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* ₹150 Eligible Referral Card (synced to 11.35s) */}
          <div
            style={{
              transform: `scale(${interpolate(card150Spring, [0, 1], [0.84, 1])}) translateY(${interpolate(card150Spring, [0, 1], [30, 0])}px)`,
              opacity: card150Spring,
              background: "linear-gradient(135deg, #1E1438, #142254)",
              border: "2px solid #60A5FA",
              borderRadius: 24,
              padding: "20px 24px",
              boxShadow: "0 18px 40px rgba(41, 82, 255, 0.28)",
            }}
          >
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 18, color: "#93C5FD", letterSpacing: "0.08em" }}>
              SUCCESSFUL ELIGIBLE REFERRAL
            </div>
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 64, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.08, marginTop: 4 }}>
              ₹150
            </div>
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 18, color: "#C4B5FD", marginTop: 4 }}>
              Subject to eligibility &amp; verification
            </div>
          </div>

          {/* +₹100 Friend Referral Bonus Card (synced to 14.62s) */}
          <div
            style={{
              transform: `scale(${interpolate(card100Spring, [0, 1], [0.84, 1])}) translateY(${interpolate(card100Spring, [0, 1], [30, 0])}px)`,
              opacity: card100Spring,
              background: "linear-gradient(135deg, #251548, #38186E)",
              border: "2px solid #A78BFA",
              borderRadius: 24,
              padding: "18px 24px",
              boxShadow: "0 18px 40px rgba(139, 92, 246, 0.28)",
            }}
          >
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 18, color: "#DDD6FE", letterSpacing: "0.08em" }}>
              FRIEND REFERRAL BONUS
            </div>
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 56, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.08, marginTop: 4 }}>
              +₹100
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
