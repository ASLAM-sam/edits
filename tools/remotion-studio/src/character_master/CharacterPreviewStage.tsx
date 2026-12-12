import React from "react";
import { AbsoluteFill } from "remotion";
import {
  BodyPartLayer,
  MasterCharacter,
} from "./MasterCharacter";
import { MouthShapeName } from "./MasterLipSync";
import {
  CharacterExpression,
  CharacterPose,
  ViewAngle,
} from "./MasterPresets";

export interface CharacterPreviewStageProps {
  expression?: CharacterExpression;
  pose?: CharacterPose;
  viewAngle?: ViewAngle;
  mouthOverride?: MouthShapeName;
  lookX?: number;
  lookY?: number;
  headTiltDeg?: number;
  blinkOverride?: boolean;
  layerMask?: BodyPartLayer;
  staticPose?: boolean;
  background?: string;
}

export const CharacterPreviewStage: React.FC<CharacterPreviewStageProps> = ({
  expression = "neutral",
  pose = "neutral_pockets",
  viewAngle = "front",
  mouthOverride,
  lookX = 0,
  lookY = 0,
  headTiltDeg = 0,
  blinkOverride = false,
  layerMask = "all",
  staticPose = true,
  background = "transparent",
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: background,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      <MasterCharacter
        expression={expression}
        pose={pose}
        viewAngle={viewAngle}
        mouthOverride={mouthOverride}
        lookX={lookX}
        lookY={lookY}
        headTiltDeg={headTiltDeg}
        blinkOverride={blinkOverride}
        layerMask={layerMask}
        staticPose={staticPose}
        scale={1.36}
        x={500}
        y={1000}
      />
    </AbsoluteFill>
  );
};
