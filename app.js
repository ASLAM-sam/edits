const STORAGE_KEY = "anime_brief_scene01_shot01_v1";

const DEFAULT_STATE = {
  title: "2D Anime-Style Illustration",
  subtitle: "Character Design & Composition Brief",
  format: "2D Digital",
  style: "Anime",
  framing: "Medium Shot",
  background: "Deep Purple",
  track01:
    "A 2D anime-style digital illustration of a youthful character, featuring thick, bold outlines and smooth digital coloring with a casual, cool aesthetic.",
  track02:
    "The character is a teenage boy with tan skin, messy and voluminous curly black hair with bangs over his forehead, and a subtle fade on the sides. He has a calm, indifferent, or half-lidded gaze with black eyes, small dark eyebrows, and a small, neutral mouth. He is wearing small black stud earrings in both ears and a thin silver necklace with a round, dark pendant. He wears a loose, oversized beige or light cream-colored sweatshirt with ribbed cuffs and collar, with his hands casually tucked into the pockets of his dark pants.",
  track03:
    "He is shown in a medium-shot, front-facing view from the waist up. He has a heavy, dark outline that makes him pop, with a soft shadow cast behind him on a solid, deep purple background. The overall style is clean and vibrant, with flat shading and subtle gradients, evoking a laid-back and slightly moody cartoon/anime vibe."
};

const SHOTS = [
  {
    id: "primary",
    label: "Primary — Front Medium Shot",
    framing: "Medium Shot",
    src: "assets/primary/scene-01-shot-01.png",
    downloadName: "scene-01-shot-01.png",
    playheadPercent: 18
  },
  {
    id: "three-quarter",
    label: "Variation 01 — 3/4 Cool Pose",
    framing: "3/4 Medium Shot",
    src: "assets/variations/three-quarter.png",
    downloadName: "scene-01-shot-01-three-quarter.png",
    playheadPercent: 50
  },
  {
    id: "closeup",
    label: "Variation 02 — Moody Close-Up",
    framing: "Medium Close-Up",
    src: "assets/variations/closeup-moody.png",
    downloadName: "scene-01-shot-01-closeup.png",
    playheadPercent: 84
  }
];

let state = loadState();
let isEditMode = false;
let activeShotIndex = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function renderFields() {
  document.getElementById("heroTitle").textContent = state.title;
  document.getElementById("heroSubtitle").textContent = state.subtitle;

  document.querySelectorAll(".editable-field").forEach((el) => {
    const key = el.dataset.key;
    if (key && state[key] !== undefined) {
      el.textContent = state[key];
    }
  });

  renderCompiledPrompt();
}

function renderCompiledPrompt() {
  const prompt = [
    `[${state.format} | ${state.style} | ${state.framing} | Background: ${state.background}]`,
    `Style: ${state.track01}`,
    `Character: ${state.track02}`,
    `Composition: ${state.track03}`
  ].join("\n\n");

  document.getElementById("compiledPrompt").textContent = prompt;
}

function setEditMode(enabled) {
  isEditMode = enabled;
  document.body.classList.toggle("edit-mode", enabled);

  const btn = document.getElementById("toggleEditBtn");
  btn.setAttribute("aria-pressed", String(enabled));

  const titleEl = document.getElementById("heroTitle");
  const subEl = document.getElementById("heroSubtitle");
  titleEl.contentEditable = String(enabled);
  subEl.contentEditable = String(enabled);

  document.querySelectorAll(".editable-field").forEach((el) => {
    el.contentEditable = String(enabled);
  });

  showToast(enabled ? "Edit mode enabled — click any field to customize" : "Edits saved locally");
}

function selectShot(index) {
  activeShotIndex = index;
  const shot = SHOTS[index];
  if (!shot) return;

  const img = document.getElementById("activeArtworkImg");
  const fallback = document.getElementById("artworkFallback");
  fallback.classList.add("hidden");
  img.classList.remove("hidden");
  img.src = shot.src;

  document.getElementById("activeShotLabel").textContent = shot.label;
  document.getElementById("activeShotFraming").textContent = shot.framing;

  const dl = document.getElementById("downloadActiveBtn");
  dl.href = shot.src;
  dl.download = shot.downloadName;

  document.getElementById("timelinePlayhead").style.left = `${shot.playheadPercent}%`;

  document.querySelectorAll(".variation-thumb").forEach((btn, idx) => {
    const active = idx === index;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll(".timeline-marker").forEach((btn, idx) => {
    btn.classList.toggle("active", idx === index);
  });
}

function buildTimelineTicks() {
  const container = document.getElementById("timelineTicks");
  const total = 49;
  for (let i = 0; i < total; i++) {
    const tick = document.createElement("span");
    tick.className = i % 6 === 0 ? "tick major" : "tick";
    container.appendChild(tick);
  }
}

function initEvents() {
  document.getElementById("toggleEditBtn").addEventListener("click", () => {
    setEditMode(!isEditMode);
  });

  document.getElementById("resetBriefBtn").addEventListener("click", () => {
    state = { ...DEFAULT_STATE };
    saveState();
    renderFields();
    showToast("Reset to original brief");
  });

  document.getElementById("heroTitle").addEventListener("input", (e) => {
    state.title = e.target.textContent.trim();
    saveState();
  });

  document.getElementById("heroSubtitle").addEventListener("input", (e) => {
    state.subtitle = e.target.textContent.trim();
    saveState();
  });

  document.querySelectorAll(".editable-field").forEach((el) => {
    el.addEventListener("input", () => {
      const key = el.dataset.key;
      if (!key) return;
      state[key] = el.textContent.trim();
      saveState();
      renderCompiledPrompt();
    });
  });

  document.getElementById("copyPromptBtn").addEventListener("click", async () => {
    const text = document.getElementById("compiledPrompt").textContent;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Prompt copied to clipboard");
    } catch {
      showToast("Select and copy the prompt manually");
    }
  });

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const payload = {
      scene: "SCENE 01",
      shot: "SHOT 01",
      ...state,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "scene-01-shot-01-brief.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported brief JSON");
  });

  document.querySelectorAll(".variation-thumb, .timeline-marker").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.shotIndex);
      selectShot(idx);
    });
  });

  const activeImg = document.getElementById("activeArtworkImg");
  activeImg.addEventListener("error", () => {
    activeImg.classList.add("hidden");
    document.getElementById("artworkFallback").classList.remove("hidden");
  });

  document.getElementById("customImageInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const fallback = document.getElementById("artworkFallback");
    fallback.classList.add("hidden");
    activeImg.classList.remove("hidden");
    activeImg.src = objectUrl;
    document.getElementById("activeShotLabel").textContent = `Custom Preview — ${file.name}`;
    const dl = document.getElementById("downloadActiveBtn");
    dl.href = objectUrl;
    dl.download = file.name;
    showToast(`Loaded ${file.name}`);
  });
}

buildTimelineTicks();
renderFields();
initEvents();
selectShot(0);
