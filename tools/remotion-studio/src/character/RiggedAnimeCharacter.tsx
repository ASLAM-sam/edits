import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { getVisemeAtTime } from "./lipsync";
import { MouthShapes } from "./MouthShapes";

export type V2Expression =
  | "playful_surprised"
  | "teasing_brow"
  | "confident_smile"
  | "excited"
  | "happy_surprised"
  | "informative"
  | "optimistic"
  | "friendly_direct"
  | "relaxed_smile";

export type V2ArmPose =
  | "scroll_phone"
  | "relaxed_pockets"
  | "point_right"
  | "gesture_open"
  | "phone_demo"
  | "point_dm";

interface RiggedAnimeCharacterProps {
  expression: V2Expression;
  armPose: V2ArmPose;
  sceneStartFrame?: number;
  poseStartFrame?: number;
  lookX?: number;
  lookY?: number;
  headTiltDeg?: number;
  headShiftX?: number;
  bodyShiftY?: number;
  scale?: number;
  x?: number;
  y?: number;
  disableLipSync?: boolean;
}

const INK = "#120D16";
const SKIN = "#DDA06E";
const SKIN_SHADOW = "#BD7B4D";
const HAIR = "#15131B";
const HAIR_HIGHLIGHT = "#2E293A";
const HAIR_FADE = "#3A3346";
const SWEATER = "#ECE2D0";
const SWEATER_SHADOW = "#D2C3AC";
const SWEATER_RIB = "#DFD2BC";
const PANTS = "#191722";
const PANTS_SHADOW = "#0F0D15";

export const RiggedAnimeCharacter: React.FC<RiggedAnimeCharacterProps> = ({
  expression,
  armPose,
  sceneStartFrame = 0,
  poseStartFrame = 0,
  lookX = 0,
  lookY = 0,
  headTiltDeg = 0,
  headShiftX = 0,
  bodyShiftY = 0,
  scale = 1,
  x = 540,
  y = 1920,
  disableLipSync = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalTimeSec = (sceneStartFrame + frame) / fps;

  const { viseme, jawDrop } = disableLipSync
    ? { viseme: "X" as const, jawDrop: 0 }
    : getVisemeAtTime(globalTimeSec);

  // Subtle organic breathing only — zero jitter/shaking
  const breathY = Math.sin((frame / fps) * 1.65) * 2.5;
  const shoulderBreath = Math.sin((frame / fps) * 1.65) * 1.2;

  const poseEase = spring({
    frame: Math.max(0, frame - poseStartFrame),
    fps,
    config: { damping: 22, stiffness: 125, mass: 0.9 },
  });

  // Smooth periodic blink every ~3.2s
  const blinkCycle = frame % 96;
  const blinkProgress =
    blinkCycle >= 86 && blinkCycle <= 91
      ? Math.sin(((blinkCycle - 86) / 5) * Math.PI)
      : 0;

  const exprCfg: Record<
    V2Expression,
    {
      eyeOpen: number;
      lBrowY: number;
      rBrowY: number;
      lBrowRot: number;
      rBrowRot: number;
      smile: number;
    }
  > = {
    playful_surprised: { eyeOpen: 1.15, lBrowY: -8, rBrowY: -8, lBrowRot: -5, rBrowRot: 5, smile: 0.35 },
    teasing_brow:      { eyeOpen: 0.94, lBrowY: -1, rBrowY: -9, lBrowRot: 3, rBrowRot: -7, smile: 0.42 },
    confident_smile:   { eyeOpen: 0.92, lBrowY: -2, rBrowY: -3, lBrowRot: -2, rBrowRot: 2, smile: 0.65 },
    excited:           { eyeOpen: 1.16, lBrowY: -9, rBrowY: -9, lBrowRot: -6, rBrowRot: 6, smile: 0.85 },
    happy_surprised:   { eyeOpen: 1.18, lBrowY: -10, rBrowY: -10, lBrowRot: -7, rBrowRot: 7, smile: 0.75 },
    informative:       { eyeOpen: 0.96, lBrowY: -2, rBrowY: -2, lBrowRot: -1, rBrowRot: 1, smile: 0.22 },
    optimistic:        { eyeOpen: 1.04, lBrowY: -5, rBrowY: -5, lBrowRot: -3, rBrowRot: 3, smile: 0.7 },
    friendly_direct:   { eyeOpen: 1.00, lBrowY: -4, rBrowY: -4, lBrowRot: -2, rBrowRot: 2, smile: 0.6 },
    relaxed_smile:     { eyeOpen: 0.92, lBrowY: -2, rBrowY: -2, lBrowRot: -1, rBrowRot: 1, smile: 0.8 },
  };

  const cfg = exprCfg[expression];
  const eyelidHeight = Math.max(0.05, cfg.eyeOpen * (1 - blinkProgress));
  const headPoseY = interpolate(poseEase, [0, 1], [5, 0]);
  const armMove = interpolate(poseEase, [0, 1], [12, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) translateY(${bodyShiftY}px) scale(${scale})`,
        transformOrigin: "bottom center",
        pointerEvents: "none",
      }}
    >
      <svg
        width="540"
        height="820"
        viewBox="0 0 500 760"
        style={{ overflow: "visible", filter: "drop-shadow(0 18px 32px rgba(8, 3, 20, 0.52))" }}
      >
        <defs>
          <linearGradient id="sweaterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SWEATER} />
            <stop offset="100%" stopColor="#DDD0BA" />
          </linearGradient>
          <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SKIN} />
            <stop offset="100%" stopColor="#D18E5C" />
          </linearGradient>
          <linearGradient id="hairFadeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={HAIR} />
            <stop offset="100%" stopColor={HAIR_FADE} />
          </linearGradient>
          <clipPath id="leftEyeClip">
            <ellipse cx="214" cy="197" rx="19" ry={10.5 * eyelidHeight} />
          </clipPath>
          <clipPath id="rightEyeClip">
            <ellipse cx="286" cy="197" rx="19" ry={10.5 * eyelidHeight} />
          </clipPath>
        </defs>

        {/* === PANTS BASE === */}
        <g id="pants-base">
          <path
            d="M 136 626 L 364 626 L 376 760 L 124 760 Z"
            fill={PANTS}
            stroke={INK}
            strokeWidth="4.8"
            strokeLinejoin="round"
          />
          <path d="M 150 634 Q 168 674 152 708" fill="none" stroke="#2D293A" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 350 634 Q 332 674 348 708" fill="none" stroke="#2D293A" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 250 640 L 250 725" fill="none" stroke={PANTS_SHADOW} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 248 725 L 252 760" fill="none" stroke={PANTS_SHADOW} strokeWidth="4" />
        </g>

        {/* === TORSO & OVERSIZED CREAM SWEATSHIRT === */}
        <g id="torso-sweatshirt" transform={`translate(0, ${breathY * 0.5})`}>
          <path
            d="M 192 312 Q 134 326 112 374 L 116 588 Q 118 622 146 626 L 354 626 Q 382 622 384 588 L 388 374 Q 366 326 308 312 Q 278 304 250 304 Q 222 304 192 312 Z"
            fill="url(#sweaterGrad)"
            stroke={INK}
            strokeWidth="4.8"
            strokeLinejoin="round"
          />
          <path
            d="M 124 580 Q 250 594 376 580 L 368 624 L 132 624 Z"
            fill={SWEATER_RIB}
            stroke={INK}
            strokeWidth="3.4"
          />
          {[-100, -80, -60, -40, -20, 0, 20, 40, 60, 80, 100].map((dx) => (
            <line
              key={dx}
              x1={250 + dx}
              y1={588}
              x2={250 + dx}
              y2={622}
              stroke="#BEB099"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}
          <path d="M 156 410 Q 178 470 158 550" fill="none" stroke={SWEATER_SHADOW} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 342 405 Q 322 470 338 548" fill="none" stroke={SWEATER_SHADOW} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 206 472 Q 250 496 296 472" fill="none" stroke={SWEATER_SHADOW} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M 140 340 Q 146 382 140 420" fill="none" stroke="#B7A992" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 360 340 Q 354 382 360 420" fill="none" stroke="#B7A992" strokeWidth="2.4" strokeLinecap="round" />

          {/* Ribbed Crewneck Collar */}
          <path
            d="M 194 310 Q 250 364 306 310 Q 314 322 310 334 Q 250 388 190 334 Q 186 322 194 310 Z"
            fill={SWEATER_RIB}
            stroke={INK}
            strokeWidth="3.8"
            strokeLinejoin="round"
          />
          {[-40, -26, -13, 0, 13, 26, 40].map((dx) => (
            <line
              key={dx}
              x1={250 + dx}
              y1={334 - Math.abs(dx) * 0.25}
              x2={250 + dx * 0.94}
              y2={355 - Math.abs(dx) * 0.25}
              stroke="#B5A68E"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}

          {/* Thin Silver Chain Necklace + Connected Round Dark Pendant */}
          <g id="necklace">
            <path
              d="M 205 316 Q 250 416 295 316"
              fill="none"
              stroke="#24212D"
              strokeWidth="4.8"
              strokeLinecap="round"
            />
            <path
              d="M 205 316 Q 250 416 295 316"
              fill="none"
              stroke="#D8DCE8"
              strokeWidth="2.4"
              strokeDasharray="3 2"
              strokeLinecap="round"
            />
            <circle cx="250" cy="367" r="3.5" fill="none" stroke="#D8DCE8" strokeWidth="2.2" />
            <circle cx="250" cy="379" r="9.5" fill="#23202C" stroke={INK} strokeWidth="2.8" />
            <circle cx="247" cy="376" r="2.8" fill="#6B687C" />
          </g>
        </g>

        {/* === NECK === */}
        <g id="neck" transform={`translate(${headShiftX * 0.3}, ${breathY * 0.6})`}>
          <path
            d="M 222 258 L 217 322 Q 250 342 283 322 L 278 258 Z"
            fill="url(#skinGrad)"
            stroke={INK}
            strokeWidth="4.4"
            strokeLinejoin="round"
          />
          <path d="M 222 272 Q 250 302 278 272 L 279 288 Q 250 314 221 288 Z" fill={SKIN_SHADOW} />
          <path d="M 226 319 Q 240 325 246 322" fill="none" stroke={SKIN_SHADOW} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 274 319 Q 260 325 254 322" fill="none" stroke={SKIN_SHADOW} strokeWidth="2.4" strokeLinecap="round" />
        </g>

        {/* === HEAD, SHARP 21+ JAW, VOLUMINOUS CURLY HAIR, SLEEK ANIME EYES & RHUBARB MOUTH === */}
        <g
          id="head-group"
          transform={`translate(${headShiftX}, ${breathY + headPoseY}) rotate(${headTiltDeg}, 250, 290)`}
        >
          <path
            d="M 152 204 Q 130 182 138 154 Q 124 128 144 102 Q 136 74 166 62 Q 186 34 224 44 Q 252 24 282 42 Q 318 32 338 62 Q 366 74 358 104 Q 376 130 362 156 Q 370 184 348 204 Z"
            fill={HAIR}
            stroke={INK}
            strokeWidth="4.8"
            strokeLinejoin="round"
          />

          <g id="ears">
            <path
              d="M 167 192 Q 147 188 147 210 Q 147 232 169 234 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
            <path d="M 159 200 Q 153 208 159 220" fill="none" stroke={SKIN_SHADOW} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="157" cy="227" r="4.4" fill="#120F17" stroke="#000" strokeWidth="1.4" />
            <circle cx="156" cy="226" r="1.3" fill="#5A5568" />

            <path
              d="M 333 192 Q 353 188 353 210 Q 353 232 331 234 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
            <path d="M 341 200 Q 347 208 341 220" fill="none" stroke={SKIN_SHADOW} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="343" cy="227" r="4.4" fill="#120F17" stroke="#000" strokeWidth="1.4" />
            <circle cx="342" cy="226" r="1.3" fill="#5A5568" />
          </g>

          <path d="M 164 156 L 175 156 L 173 192 L 162 190 Z" fill="url(#hairFadeGrad)" />
          <path d="M 336 156 L 325 156 L 327 192 L 338 190 Z" fill="url(#hairFadeGrad)" />

          <path
            d={`M 169 140 L 169 206 Q 172 234 196 256 L 234 ${282 + jawDrop * 0.45} Q 250 ${289 + jawDrop * 0.45} 266 ${282 + jawDrop * 0.45} L 304 256 Q 328 234 331 206 L 331 140 Z`}
            fill="url(#skinGrad)"
            stroke={INK}
            strokeWidth="4.4"
            strokeLinejoin="round"
          />

          <path d="M 173 136 Q 250 158 327 136 L 327 160 Q 250 176 173 160 Z" fill={SKIN_SHADOW} opacity="0.5" />

          <path
            d="M 249 194 L 245 219 Q 250 223 255 220"
            fill="none"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M 244 218 L 249 201 L 249 221 Z" fill={SKIN_SHADOW} opacity="0.68" />

          <g id="eyes">
            <path
              d={`M 193 197 Q 214 ${197 - 12 * eyelidHeight} 233 197 Q 214 ${197 + 10 * eyelidHeight} 193 197 Z`}
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth="3.0"
              strokeLinejoin="round"
            />
            <g clipPath="url(#leftEyeClip)">
              <circle cx={214 + lookX * 4.5} cy={197 + lookY * 2.8} r="9.8" fill="#17131E" />
              <circle cx={214 + lookX * 4.5} cy={197 + lookY * 2.8} r="4.5" fill="#0A070E" />
              <circle cx={209 + lookX * 4.5} cy={193 + lookY * 2.8} r="2.7" fill="#FFFFFF" />
              <circle cx={218 + lookX * 4.5} cy={201 + lookY * 2.8} r="1.4" fill="#C4B5FD" opacity="0.7" />
            </g>
            <path
              d={`M 190 ${196 - 3 * eyelidHeight} Q 214 ${184 - 4 * eyelidHeight} 236 ${196 - 2 * eyelidHeight}`}
              fill="none"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinecap="round"
            />

            <path
              d={`M 267 197 Q 286 ${197 - 12 * eyelidHeight} 307 197 Q 286 ${197 + 10 * eyelidHeight} 267 197 Z`}
              fill="#FFFFFF"
              stroke={INK}
              strokeWidth="3.0"
              strokeLinejoin="round"
            />
            <g clipPath="url(#rightEyeClip)">
              <circle cx={286 + lookX * 4.5} cy={197 + lookY * 2.8} r="9.8" fill="#17131E" />
              <circle cx={286 + lookX * 4.5} cy={197 + lookY * 2.8} r="4.5" fill="#0A070E" />
              <circle cx={281 + lookX * 4.5} cy={193 + lookY * 2.8} r="2.7" fill="#FFFFFF" />
              <circle cx={290 + lookX * 4.5} cy={201 + lookY * 2.8} r="1.4" fill="#C4B5FD" opacity="0.7" />
            </g>
            <path
              d={`M 264 ${196 - 2 * eyelidHeight} Q 286 ${184 - 4 * eyelidHeight} 310 ${196 - 3 * eyelidHeight}`}
              fill="none"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinecap="round"
            />

            <path d="M 200 211 Q 214 214 227 211" fill="none" stroke={SKIN_SHADOW} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 273 211 Q 286 214 300 211" fill="none" stroke={SKIN_SHADOW} strokeWidth="1.6" strokeLinecap="round" />
          </g>

          <g id="eyebrows">
            <path
              d="M 192 174 Q 214 167 234 174"
              fill="none"
              stroke={INK}
              strokeWidth="5.0"
              strokeLinecap="round"
              transform={`translate(0, ${cfg.lBrowY}) rotate(${cfg.lBrowRot}, 214, 172)`}
            />
            <path
              d="M 266 174 Q 286 167 308 174"
              fill="none"
              stroke={INK}
              strokeWidth="5.0"
              strokeLinecap="round"
              transform={`translate(0, ${cfg.rBrowY}) rotate(${cfg.rBrowRot}, 286, 172)`}
            />
          </g>

          <g id="mouth-rig">
            <MouthShapes viseme={viseme} smileAmount={cfg.smile} cx={250} cy={248} />
          </g>

          <g id="hair-front">
            <path
              d="M 148 178 Q 134 142 152 108 Q 140 76 172 60 Q 196 30 236 42 Q 268 22 302 44 Q 344 50 344 96 Q 370 128 352 178 Q 340 150 328 144 Q 322 168 304 156 Q 294 128 282 124 Q 284 158 266 168 Q 254 146 248 126 Q 238 158 218 164 Q 210 138 200 130 Q 190 158 174 152 Q 166 168 148 178 Z"
              fill={HAIR}
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
            <path d="M 188 80 Q 216 64 238 82" fill="none" stroke={HAIR_HIGHLIGHT} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 258 72 Q 288 58 312 78" fill="none" stroke={HAIR_HIGHLIGHT} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 166 116 Q 192 96 212 114" fill="none" stroke={HAIR_HIGHLIGHT} strokeWidth="3.0" strokeLinecap="round" />
            <path d="M 282 106 Q 310 92 328 112" fill="none" stroke={HAIR_HIGHLIGHT} strokeWidth="3.0" strokeLinecap="round" />
          </g>
        </g>

        {/* === SMOOTH DROP-SHOULDER ARMS & ANATOMICAL ANIME HANDS === */}
        {armPose === "scroll_phone" && (
          <g id="arms-scroll-phone" transform={`translate(0, ${shoulderBreath})`}>
            <path
              d="M 122 356 C 84 445 88 518 136 534 C 166 544 192 528 206 518 L 208 486 C 174 494 152 482 148 456 C 142 420 146 382 150 356"
              fill="url(#sweaterGrad)"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
            <path
              d="M 378 356 C 416 445 412 518 364 534 C 334 544 308 528 294 518 L 292 486 C 326 494 348 482 352 456 C 358 420 354 382 350 356"
              fill="url(#sweaterGrad)"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
            <rect x="212" y="438" width="76" height="126" rx="14" fill="#1B1926" stroke={INK} strokeWidth="4.2" />
            <rect x="220" y="446" width="18" height="22" rx="6" fill="#0F0E16" />
            <circle cx="226" cy="453" r="3" fill="#4B5563" />
            <circle cx="226" cy="462" r="3" fill="#4B5568" />
            <path d="M 196 492 Q 214 484 226 496 Q 228 524 202 528 Z" fill={SKIN} stroke={INK} strokeWidth="3.6" />
            <path d="M 304 492 Q 286 484 274 496 Q 272 524 298 528 Z" fill={SKIN} stroke={INK} strokeWidth="3.6" />
          </g>
        )}

        {armPose === "relaxed_pockets" && (
          <g id="arms-relaxed-pockets" transform={`translate(0, ${shoulderBreath})`}>
            <path
              d="M 122 356 C 88 446 92 544 134 628 L 160 612 C 138 552 138 468 148 378"
              fill="url(#sweaterGrad)"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
            <path
              d="M 378 356 C 412 446 408 544 366 628 L 340 612 C 362 552 362 468 352 378"
              fill="url(#sweaterGrad)"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
          </g>
        )}

        {armPose === "point_right" && (
          <g id="arms-point-right" transform={`translate(0, ${shoulderBreath})`}>
            <path
              d="M 122 356 C 88 446 92 544 134 628 L 160 612 C 138 552 138 468 148 378"
              fill="url(#sweaterGrad)"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
            <g transform={`translate(${-armMove * 0.35}, ${armMove * 0.25})`}>
              <path
                d="M 376 356 C 416 402 426 446 420 474 C 416 492 396 496 382 480 C 368 462 356 422 350 378"
                fill="url(#sweaterGrad)"
                stroke={INK}
                strokeWidth="4.6"
                strokeLinejoin="round"
              />
              <path d="M 392 454 L 424 464 L 416 492 L 384 480 Z" fill={SWEATER_RIB} stroke={INK} strokeWidth="3.6" />
              <path
                d="M 420 464 L 478 442 Q 486 440 486 447 Q 485 454 454 468 Q 466 474 462 483 Q 454 494 434 494 Q 418 492 414 476 Z"
                fill={SKIN}
                stroke={INK}
                strokeWidth="3.6"
                strokeLinejoin="round"
              />
              <path d="M 436 474 Q 448 476 454 473" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </g>
        )}

        {armPose === "gesture_open" && (
          <g id="arms-gesture-open" transform={`translate(0, ${shoulderBreath})`}>
            <g transform={`translate(${armMove * 0.25}, ${armMove * 0.35})`}>
              <path
                d="M 122 356 C 82 418 76 474 98 498 C 110 510 132 504 144 482 C 152 464 150 416 148 378"
                fill="url(#sweaterGrad)"
                stroke={INK}
                strokeWidth="4.6"
                strokeLinejoin="round"
              />
              <path d="M 94 472 L 126 462 L 134 492 L 102 502 Z" fill={SWEATER_RIB} stroke={INK} strokeWidth="3.6" />
              {/* Sculpted anime open palm hand (thumb + 4 natural fingers) */}
              <path
                d="M 102 468 L 88 450 Q 82 442 88 438 Q 94 436 102 446 L 100 422 Q 100 414 106 415 Q 112 416 113 434 L 116 414 Q 118 408 124 410 Q 128 412 126 434 L 132 420 Q 136 416 140 420 Q 142 426 135 446 L 132 464 L 122 474 Z"
                fill={SKIN}
                stroke={INK}
                strokeWidth="3.4"
                strokeLinejoin="round"
              />
            </g>
            <path
              d="M 378 356 C 412 446 408 544 366 628 L 340 612 C 362 552 362 468 352 378"
              fill="url(#sweaterGrad)"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
          </g>
        )}

        {armPose === "phone_demo" && (
          <g id="arms-phone-demo" transform={`translate(0, ${shoulderBreath})`}>
            <path
              d="M 122 356 C 88 446 92 544 134 628 L 160 612 C 138 552 138 468 148 378"
              fill="url(#sweaterGrad)"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
            <g transform={`translate(0, ${armMove * 0.35})`}>
              <path
                d="M 376 356 C 418 418 420 478 398 504 C 384 518 362 510 356 486 C 350 464 352 420 350 378"
                fill="url(#sweaterGrad)"
                stroke={INK}
                strokeWidth="4.6"
                strokeLinejoin="round"
              />
              <rect x="380" y="380" width="72" height="126" rx="14" fill="#181524" stroke={INK} strokeWidth="4.0" />
              <rect x="388" y="392" width="56" height="100" rx="8" fill="#2563EB" />
              <circle cx="416" cy="438" r="15" fill="#FFFFFF" opacity="0.94" />
              <path d="M 409 438 L 414 443 L 424 432" fill="none" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 372 470 Q 392 458 402 472 Q 404 500 380 508 Z" fill={SKIN} stroke={INK} strokeWidth="3.6" />
            </g>
          </g>
        )}

        {armPose === "point_dm" && (
          <g id="arms-point-dm" transform={`translate(0, ${shoulderBreath})`}>
            <path
              d="M 122 356 C 88 446 92 544 134 628 L 160 612 C 138 552 138 468 148 378"
              fill="url(#sweaterGrad)"
              stroke={INK}
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
            <g transform={`translate(${-armMove * 0.25}, ${armMove * 0.25})`}>
              <path
                d="M 376 356 C 418 394 428 432 418 460 C 412 476 392 478 378 462 C 366 446 356 410 350 378"
                fill="url(#sweaterGrad)"
                stroke={INK}
                strokeWidth="4.6"
                strokeLinejoin="round"
              />
              <path d="M 386 436 L 418 444 L 410 472 L 380 462 Z" fill={SWEATER_RIB} stroke={INK} strokeWidth="3.6" />
              <path
                d="M 412 444 L 464 398 Q 472 392 474 400 Q 474 408 444 438 Q 456 444 452 454 Q 442 466 420 464 Z"
                fill={SKIN}
                stroke={INK}
                strokeWidth="3.6"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
