import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { RiggedAnimeCharacter } from "../../character/RiggedAnimeCharacter";
import { CyberBackdrop } from "../../components/CyberBackdrop";
import { MaskedReveal } from "../../components/MaskedReveal";

export const SceneV2_05Upcoming: React.FC = () => {
  const frame = useCurrentFrame(); // Local 0 -> 327 (global 758 -> 1085 / 25.25s -> 36.15s)
  const { fps } = useVideoConfig();

  // 0..135f (25.25-29.76s): "Matlab khud bhi refer kar, apne friends ko bhi bata! Aur ye toh bas shuruaat hai bhai!"
  // 135..327f (29.76-36.15s): "Aage bhi aise aur referral opportunities laane wale hain..."
  const isUpcoming = frame >= 135;

  const netSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 140 } });
  const upSpring = spring({ frame: Math.max(0, frame - 140), fps, config: { damping: 15, stiffness: 145 } });

  const camScale = isUpcoming ? interpolate(frame, [135, 327], [1.46, 1.56]) : 1.44;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <CyberBackdrop accentColor={isUpcoming ? "#2952FF" : "#8B5CF6"} secondaryColor="#A78BFA" speed={isUpcoming ? 1.15 : 0.9} />

      {/* Top Visuals */}
      {!isUpcoming ? (
        <div
          style={{
            position: "absolute",
            top: 120,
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

          {/* Animated Social Share Network Card */}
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
            top: 118,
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

          <MaskedReveal enterFrame={145} direction="up">
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 64, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.06 }}>
              MORE OPPORTUNITIES
              <span style={{ color: "#60A5FA", display: "block" }}>COMING SOON</span>
            </div>
          </MaskedReveal>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              marginTop: 8,
              width: "100%",
              opacity: upSpring,
              transform: `translateY(${interpolate(upSpring, [0, 1], [24, 0])}px)`,
            }}
          >
            <div style={{ display: "flex", gap: 16 }}>
              <div
                style={{
                  background: "rgba(19, 12, 36, 0.92)",
                  border: "1.5px solid rgba(167, 139, 250, 0.5)",
                  borderRadius: 16,
                  padding: "16px 24px",
                  fontFamily: "Inter, sans-serif",
                  fontSize: 24,
                  fontWeight: 800,
                  color: "#F4F2F8",
                }}
              >
                Simple Account Opening
              </div>
              <div
                style={{
                  background: "rgba(19, 12, 36, 0.92)",
                  border: "1.5px solid rgba(96, 165, 250, 0.5)",
                  borderRadius: 16,
                  padding: "16px 24px",
                  fontFamily: "Inter, sans-serif",
                  fontSize: 24,
                  fontWeight: 800,
                  color: "#93C5FD",
                }}
              >
                Future Referral Drops
              </div>
            </div>

            <div
              style={{
                width: "86%",
                background: "rgba(17, 12, 34, 0.90)",
                border: "1.5px solid rgba(96, 165, 250, 0.35)",
                borderRadius: 20,
                padding: "18px 24px",
                fontFamily: "Inter, sans-serif",
                fontSize: 22,
                color: "#CBD5E1",
              }}
            >
              Earn opportunities through verified account openings — stay tuned!
            </div>
          </div>
        </div>
      )}

      <RiggedAnimeCharacter
        expression={isUpcoming ? "optimistic" : "confident_smile"}
        armPose={isUpcoming ? "point_right" : "gesture_open"}
        sceneStartFrame={758}
        poseStartFrame={isUpcoming ? 135 : 0}
        headTiltDeg={isUpcoming ? -2 : 2}
        scale={camScale}
        x={540}
        y={1920}
      />
    </AbsoluteFill>
  );
};
