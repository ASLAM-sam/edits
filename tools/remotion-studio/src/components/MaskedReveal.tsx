import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface MaskedRevealProps {
  children: React.ReactNode;
  enterFrame?: number;
  direction?: "up" | "down" | "left" | "right";
  distance?: number;
  style?: React.CSSProperties;
}

export const MaskedReveal: React.FC<MaskedRevealProps> = ({
  children,
  enterFrame = 0,
  direction = "up",
  distance = 90,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - enterFrame);

  const prog = spring({
    frame: local,
    fps,
    config: { damping: 18, stiffness: 190, mass: 0.75 },
  });

  const offset = interpolate(prog, [0, 1], [distance, 0]);
  const sign = direction === "up" || direction === "left" ? 1 : -1;
  const transform =
    direction === "up" || direction === "down"
      ? `translateY(${offset * sign}px)`
      : `translateX(${offset * sign}px)`;

  const opacity = interpolate(prog, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{ overflow: "hidden", ...style }}>
      <div style={{ transform, opacity }}>{children}</div>
    </div>
  );
};
