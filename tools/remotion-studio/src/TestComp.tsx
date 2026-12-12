import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const TestComp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const opacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#140B24",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          opacity,
          padding: "32px 56px",
          borderRadius: 20,
          border: "2px solid #8B5CF6",
          backgroundColor: "#1E1433",
          color: "#F4F2F8",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 4, color: "#A78BFA", marginBottom: 12 }}>
          REMOTION STUDIO READY
        </div>
        <div style={{ fontSize: 52, fontWeight: 800 }}>Scene 01 · Shot 01</div>
      </div>
    </AbsoluteFill>
  );
};
