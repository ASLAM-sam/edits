import React from "react";
import "./fonts/fonts.css";
import { Composition } from "remotion";
import { TestComp } from "./TestComp";
import { AngelOneReel } from "./AngelOneReel";
import { AngelOneReferralV2 } from "./v2/AngelOneReferralV2";
import { AngelOneReferralV3 } from "./v3/AngelOneReferralV3";
import { AngelOneReelLocked } from "./v3/AngelOneReelLocked";
import { PaletteABCompare } from "./v3/PaletteABCompare";
import { CharacterPreviewStage } from "./character_master/CharacterPreviewStage";
import { CharacterDemoVideo } from "./character_master/CharacterDemoVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PaletteA-Emerald"
        component={PaletteABCompare}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ paletteId: "emeraldLime" as const }}
      />
      <Composition
        id="PaletteB-Amber"
        component={PaletteABCompare}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ paletteId: "charcoalAmber" as const }}
      />
      <Composition
        id="AngelOneReelLocked"
        component={AngelOneReelLocked}
        durationInFrames={1374}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ enableQaLog: false }}
      />
      <Composition
        id="AngelOneReferralV3"
        component={AngelOneReferralV3}
        durationInFrames={1374}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CharacterMasterTest"
        component={CharacterPreviewStage}
        durationInFrames={30}
        fps={30}
        width={1000}
        height={1000}
        defaultProps={{
          expression: "neutral",
          pose: "neutral_pockets",
          viewAngle: "front",
          staticPose: true,
          background: "transparent",
        }}
      />
      <Composition
        id="CharacterDemoVideo"
        component={CharacterDemoVideo}
        durationInFrames={735}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AngelOneReferralV2"
        component={AngelOneReferralV2}
        durationInFrames={1374}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AngelOneReel"
        component={AngelOneReel}
        durationInFrames={1425}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TestComp"
        component={TestComp}
        durationInFrames={60}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
