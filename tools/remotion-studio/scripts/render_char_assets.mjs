import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderStill,
  selectComposition,
} from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, "..");
const WORKSPACE_ROOT = path.resolve(STUDIO_ROOT, "../..");
const MASTER_DIR = path.join(WORKSPACE_ROOT, "assets", "character_master");

const modeArg = process.argv.find((a) => a.startsWith("--mode=")) || "--mode=test4";
const mode = modeArg.split("=")[1];

async function run() {
  console.log(`Bundling Remotion project from ${STUDIO_ROOT}...`);
  const serveUrl = await bundle({
    entryPoint: path.join(STUDIO_ROOT, "src", "index.ts"),
    webpackOverride: (config) => config,
  });

  const browser = await openBrowser("chrome");

  const renderItem = async (compId, inputProps, outPath, frame = 0) => {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const composition = await selectComposition({
      serveUrl,
      id: compId,
      inputProps,
      puppeteerInstance: browser,
    });
    await renderStill({
      composition,
      serveUrl,
      output: outPath,
      inputProps,
      frame,
      imageFormat: "png",
      puppeteerInstance: browser,
      transparent: true,
    });
    console.log("Rendered:", path.relative(MASTER_DIR, outPath));
  };

  try {
    if (mode === "test4") {
      const testDir = path.join(MASTER_DIR, "preview", "test_stills");
      await renderItem(
        "CharacterMasterTest",
        {
          expression: "neutral",
          pose: "neutral_pockets",
          viewAngle: "front",
          staticPose: true,
          background: "#FFFFFF",
        },
        path.join(testDir, "01_front_neutral.png")
      );
      await renderItem(
        "CharacterMasterTest",
        {
          expression: "smiling",
          pose: "presenting_one_hand",
          viewAngle: "front",
          staticPose: true,
          background: "#FFFFFF",
        },
        path.join(testDir, "02_presenting_smiling.png")
      );
      await renderItem(
        "CharacterMasterTest",
        {
          expression: "neutral",
          pose: "neutral_pockets",
          viewAngle: "side_right",
          staticPose: true,
          background: "#FFFFFF",
        },
        path.join(testDir, "03_side_right.png")
      );
      await renderItem(
        "CharacterMasterTest",
        {
          expression: "smiling",
          pose: "waving",
          viewAngle: "front",
          staticPose: true,
          background: "#825AEB",
        },
        path.join(testDir, "04_waving_purple.png")
      );
    } else if (mode === "mouths") {
      const mouthSpecs = [
        ["01_closed", "closed"],
        ["02_slightly_open", "slightly_open"],
        ["03_fully_open", "fully_open"],
        ["04_smile", "smile"],
        ["05_small_o", "small_o"],
        ["06_wide_vowel", "wide_vowel"],
        ["07_teeth_visible", "teeth_visible"],
        ["08_mbp_closed", "mbp_closed"],
        ["09_fv_bite", "fv_bite"],
        ["10_resting", "resting"],
      ];
      for (const [fileBase, mShape] of mouthSpecs) {
        await renderItem(
          "CharacterMasterTest",
          {
            expression: "neutral",
            pose: "neutral_pockets",
            viewAngle: "front",
            mouthOverride: mShape,
            layerMask: "mouth",
            staticPose: true,
            background: "transparent",
          },
          path.join(MASTER_DIR, "mouth_shapes", `${fileBase}.png`)
        );
      }
    } else if (mode === "all") {
      // 17 required poses / expressions
      const poseSpecs = [
        ["01_front_neutral", { expression: "neutral", pose: "neutral_pockets", viewAngle: "front" }],
        ["02_front_smiling", { expression: "smiling", pose: "neutral_pockets", viewAngle: "front" }],
        ["03_front_talking", { expression: "talking", pose: "neutral_pockets", viewAngle: "front", mouthOverride: "fully_open" }],
        ["04_surprised", { expression: "surprised", pose: "neutral_pockets", viewAngle: "front", mouthOverride: "small_o" }],
        ["05_excited", { expression: "excited", pose: "presenting_one_hand", viewAngle: "front", mouthOverride: "teeth_visible" }],
        ["06_slightly_confused", { expression: "confused", pose: "neutral_pockets", viewAngle: "front", headTiltDeg: -5 }],
        ["07_relaxed_half_lidded", { expression: "relaxed_half_lidded", pose: "neutral_pockets", viewAngle: "front" }],
        ["08_laughing", { expression: "laughing", pose: "neutral_pockets", viewAngle: "front", mouthOverride: "teeth_visible" }],
        ["09_serious_explaining", { expression: "serious_explaining", pose: "explaining_both_hands", viewAngle: "front", mouthOverride: "slightly_open" }],
        ["10_looking_left", { expression: "neutral", pose: "neutral_pockets", viewAngle: "three_quarter_left", lookX: -1 }],
        ["11_looking_right", { expression: "neutral", pose: "neutral_pockets", viewAngle: "three_quarter_right", lookX: 1 }],
        ["12_looking_at_phone", { expression: "relaxed_half_lidded", pose: "looking_phone", viewAngle: "front", lookY: 1, headTiltDeg: 4 }],
        ["13_one_hand_presenting", { expression: "smiling", pose: "presenting_one_hand", viewAngle: "front" }],
        ["14_pointing_gesture", { expression: "excited", pose: "pointing", viewAngle: "front" }],
        ["15_both_hands_explaining", { expression: "serious_explaining", pose: "explaining_both_hands", viewAngle: "front" }],
        ["16_phone_holding_pose", { expression: "smiling", pose: "phone_holding", viewAngle: "front" }],
        ["17_final_waving_pose", { expression: "smiling", pose: "waving", viewAngle: "front" }],
      ];

      for (const [name, props] of poseSpecs) {
        await renderItem(
          "CharacterMasterTest",
          { ...props, staticPose: true, background: "transparent" },
          path.join(MASTER_DIR, "poses", `${name}.png`)
        );
      }

      // 9 pure expression closeups / front neutral body
      const exprSpecs = [
        ["01_neutral", { expression: "neutral", mouthOverride: "resting" }],
        ["02_smiling", { expression: "smiling", mouthOverride: "smile" }],
        ["03_talking", { expression: "talking", mouthOverride: "wide_vowel" }],
        ["04_surprised", { expression: "surprised", mouthOverride: "small_o" }],
        ["05_excited", { expression: "excited", mouthOverride: "teeth_visible" }],
        ["06_confused", { expression: "confused", mouthOverride: "resting", headTiltDeg: -4 }],
        ["07_relaxed_half_lidded", { expression: "relaxed_half_lidded", mouthOverride: "resting" }],
        ["08_laughing", { expression: "laughing", mouthOverride: "teeth_visible" }],
        ["09_serious_explaining", { expression: "serious_explaining", mouthOverride: "slightly_open" }],
      ];
      for (const [name, props] of exprSpecs) {
        await renderItem(
          "CharacterMasterTest",
          { ...props, pose: "neutral_pockets", viewAngle: "front", staticPose: true, background: "transparent" },
          path.join(MASTER_DIR, "expressions", `${name}.png`)
        );
      }

      // Turnaround views (front, 3/4 left, 3/4 right, side left, side right)
      const turnSpecs = [
        ["turn_01_front", { viewAngle: "front" }],
        ["turn_02_three_quarter_left", { viewAngle: "three_quarter_left" }],
        ["turn_03_three_quarter_right", { viewAngle: "three_quarter_right" }],
        ["turn_04_side_left", { viewAngle: "side_left" }],
        ["turn_05_side_right", { viewAngle: "side_right" }],
      ];
      for (const [name, props] of turnSpecs) {
        await renderItem(
          "CharacterMasterTest",
          { ...props, expression: "neutral", pose: "neutral_pockets", staticPose: true, background: "transparent" },
          path.join(MASTER_DIR, "character_model_sheet", `${name}.png`)
        );
      }

      // 10 mouth shapes
      const mouthSpecs = [
        ["01_closed", "closed"],
        ["02_slightly_open", "slightly_open"],
        ["03_fully_open", "fully_open"],
        ["04_smile", "smile"],
        ["05_small_o", "small_o"],
        ["06_wide_vowel", "wide_vowel"],
        ["07_teeth_visible", "teeth_visible"],
        ["08_mbp_closed", "mbp_closed"],
        ["09_fv_bite", "fv_bite"],
        ["10_resting", "resting"],
      ];
      for (const [fileBase, mShape] of mouthSpecs) {
        await renderItem(
          "CharacterMasterTest",
          {
            expression: "neutral",
            pose: "neutral_pockets",
            viewAngle: "front",
            mouthOverride: mShape,
            layerMask: "mouth",
            staticPose: true,
            background: "transparent",
          },
          path.join(MASTER_DIR, "mouth_shapes", `${fileBase}.png`)
        );
      }

      // 15 body part layers
      const partLayers = [
        "head",
        "hair",
        "eyes",
        "eyelids",
        "eyebrows",
        "nose",
        "mouth",
        "jaw",
        "neck",
        "torso",
        "shoulders",
        "arms",
        "hands",
        "sweatshirt",
        "accessories",
      ];
      for (const part of partLayers) {
        await renderItem(
          "CharacterMasterTest",
          {
            expression: "neutral",
            pose: "presenting_one_hand",
            viewAngle: "front",
            layerMask: part,
            staticPose: true,
            background: "transparent",
          },
          path.join(MASTER_DIR, "body_parts", `${part}.png`)
        );
      }

      // 6 isolated gesture renders
      const gestureSpecs = [
        ["01_one_hand_presenting", { pose: "presenting_one_hand", expression: "smiling" }],
        ["02_pointing", { pose: "pointing", expression: "excited" }],
        ["03_both_hands_explaining", { pose: "explaining_both_hands", expression: "serious_explaining" }],
        ["04_phone_looking", { pose: "looking_phone", expression: "relaxed_half_lidded", lookY: 1 }],
        ["05_phone_holding", { pose: "phone_holding", expression: "smiling" }],
        ["06_waving", { pose: "waving", expression: "smiling" }],
      ];
      for (const [fileBase, props] of gestureSpecs) {
        await renderItem(
          "CharacterMasterTest",
          { ...props, viewAngle: "front", staticPose: true, background: "transparent" },
          path.join(MASTER_DIR, "gestures", `${fileBase}.png`)
        );
      }
    }
  } finally {
    await browser.close({ silent: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
