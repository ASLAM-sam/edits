import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const studioDir = path.resolve("c:/Users/AMAN/Desktop/edits/tools/remotion-studio");
const { bundle } = require(path.join(studioDir, "node_modules/@remotion/bundler"));
const { selectComposition, renderStill, openBrowser } = require(path.join(studioDir, "node_modules/@remotion/renderer"));

// Sample representative frames across ALL 6 scenes, captions, and loop boundaries
const PROBE_FRAMES = [0, 45, 90, 225, 330, 360, 444, 600, 660, 810, 990, 1020, 1140, 1320, 1368, 1373];

async function main() {
  const outPath = path.resolve("c:/Users/AMAN/Desktop/edits/analysis/qa_dom_report.json");
  const tmpPng = path.join(os.tmpdir(), "qa_probe_tmp.png");

  console.log("Bundling Remotion studio for DOM QA...");
  const serveUrl = await bundle({
    entryPoint: path.join(studioDir, "src/index.ts"),
    webpackOverride: (cfg) => cfg,
  });

  const browser = await openBrowser("chrome");
  const comp = await selectComposition({
    serveUrl,
    id: "AngelOneReelLocked",
    inputProps: { enableQaLog: true },
    puppeteerInstance: browser,
  });

  const results = [];
  for (const frame of PROBE_FRAMES) {
    let captured = null;
    await renderStill({
      composition: comp,
      serveUrl,
      output: tmpPng,
      frame,
      inputProps: { enableQaLog: true },
      puppeteerInstance: browser,
      onBrowserLog: (log) => {
        if (log.text && log.text.startsWith("[QA_DOM_JSON]")) {
          captured = JSON.parse(log.text.slice("[QA_DOM_JSON]".length));
        }
      },
    });
    if (!captured) {
      throw new Error(`No QA DOM snapshot captured at frame ${frame}`);
    }
    results.push(captured);
  }

  await browser.close({ silent: false });
  if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({ frames: results }, null, 2), "utf-8");
  console.log("Saved DOM QA metrics for", results.length, "frames ->", outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
