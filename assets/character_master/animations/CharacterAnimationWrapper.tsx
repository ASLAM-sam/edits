import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MasterCharacter, MasterCharacterProps } from "./MasterCharacter";
import { ANIMATION_PRESETS, AnimationPresetName } from "./MasterPresets";

export interface CharacterAnimationWrapperProps
  extends Omit<MasterCharacterProps, "expression" | "pose" | "viewAngle"> {
  preset: AnimationPresetName;
  expressionOverride?: MasterCharacterProps["expression"];
  poseOverride?: MasterCharacterProps["pose"];
  viewAngleOverride?: MasterCharacterProps["viewAngle"];
  enterFromOffsetX?: number;
  enterFromOffsetY?: number;
  enterFromScale?: number;
  enterDurationFrames?: number;
  enterTiltDeg?: number;
}

/**
 * Wraps MasterCharacter with deterministic, eased entrance & bottom-up transitions
 * (smooth bezier rise + subtle scale bloom + crisp opacity settle, zero random jitter).
 */
export const CharacterAnimationWrapper: React.FC<CharacterAnimationWrapperProps> = ({
  preset,
  expressionOverride,
  poseOverride,
  viewAngleOverride,
  enterFromOffsetX = 0,
  enterFromOffsetY = 44, // Smooth signature bottom-up transition by default
  enterFromScale = 0.94,
  enterDurationFrames = 14,
  enterTiltDeg = 1.8,
  poseStartFrame = 0,
  headTiltDeg = 0,
  x,
  y,
  scale = 1,
  ...rest
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cfg = ANIMATION_PRESETS[preset];

  const dur = Math.max(1, enterDurationFrames);
  const settleProgress = interpolate(frame, [0, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Gentle organic spring follow-through for scale settle
  const spr = spring({
    frame,
    fps,
    config: { damping: 19, stiffness: 135, mass: 0.85 },
  });

  const dx = interpolate(settleProgress, [0, 1], [enterFromOffsetX, 0]);
  const dy = interpolate(settleProgress, [0, 1], [enterFromOffsetY, 0]);
  const entryScale = interpolate(spr, [0, 1], [enterFromScale, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const entryTilt = interpolate(settleProgress, [0, 1], [enterTiltDeg, 0]);
  const opacity = interpolate(frame, [0, Math.min(7, dur)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ opacity }}>
      <MasterCharacter
        expression={expressionOverride ?? cfg.expression}
        pose={poseOverride ?? cfg.pose}
        viewAngle={viewAngleOverride ?? cfg.viewAngle}
        poseStartFrame={poseStartFrame}
        headTiltDeg={headTiltDeg + entryTilt}
        x={x !== undefined ? x + dx : undefined}
        y={y !== undefined ? y + dy : undefined}
        scale={scale * entryScale}
        {...rest}
      />
    </div>
  );
};
