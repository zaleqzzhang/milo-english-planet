import { dailyMissions, providers, ttsProviders, sttProviders } from "./data.js";

const STORAGE_KEY = "milo-english-planet-v1";

export function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function yesterdayKey() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return todayKey(date);
}

function defaultLLM() {
  return {
    enabled: false,
    provider: "openai",
    baseUrl: providers.openai.baseUrl,
    model: providers.openai.model,
    apiKey: ""
  };
}

function defaultTTS() {
  return {
    enabled: false,
    provider: "openai",
    baseUrl: ttsProviders.openai.baseUrl,
    model: ttsProviders.openai.model,
    voice: ttsProviders.openai.voice,
    apiKey: ""
  };
}

function defaultSTT() {
  return {
    enabled: false,
    provider: "openai",
    baseUrl: sttProviders.openai.baseUrl,
    model: sttProviders.openai.model,
    language: "en",
    apiKey: ""
  };
}

function defaultState() {
  return {
    version: 1,
    profile: {
      name: "小探险家",
      interest: "animals",
      onboarded: false
    },
    stats: {
      stars: 0,
      xp: 0,
      streak: 0,
      lastVisit: "",
      totalAudio: 0,
      totalSpeak: 0,
      totalDialogues: 0,
      phonicsCount: 0,
      builderCount: 0,
      chatCount: 0,
      unitsCompleted: [],
      dialoguesCompleted: []
    },
    daily: {
      date: todayKey(),
      listen: 0,
      speak: 0,
      dialogue: 0,
      claimed: []
    },
    badges: [],
    wordBook: [],
    starHistory: {},
    settings: {
      sound: true,
      rate: 0.88,
      reducedMotion: false,
      dailyGoal: 15
    },
    llm: defaultLLM(),
    tts: defaultTTS(),
    stt: defaultSTT(),
    chatHistory: []
  };
}

function deepMerge(base, extra) {
  if (!extra || typeof extra !== "object" || Array.isArray(extra)) return extra ?? base;
  const result = { ...base };
  for (const [key, value] of Object.entries(extra)) {
    if (value && typeof value === "object" && !Array.isArray(value) && base?.[key] && typeof base[key] === "object" && !Array.isArray(base[key])) {
      result[key] = deepMerge(base[key], value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

export function loadState() {
  const base = defaultState();
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    saved = {};
  }
  const state = deepMerge(base, saved);
  const today = todayKey();
  if (state.daily.date !== today) {
    state.daily = { date: today, listen: 0, speak: 0, dialogue: 0, claimed: [] };
  }
  if (state.stats.lastVisit !== today) {
    state.stats.streak = state.stats.lastVisit === yesterdayKey() ? Math.max(1, state.stats.streak) + 1 : 1;
    state.stats.lastVisit = today;
  }
  if (!state.stats.streak) state.stats.streak = 1;
  if (!state.starHistory[today]) state.starHistory[today] = 0;
  return state;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The app remains usable even when storage is unavailable.
  }
}

export function resetState() {
  const fresh = defaultState();
  fresh.stats.streak = 1;
  fresh.stats.lastVisit = todayKey();
  fresh.starHistory[todayKey()] = 0;
  saveState(fresh);
  return fresh;
}

export function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function normalizeText(value = "") {
  return String(value)
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

export function dayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

export function levelFromXp(xp = 0) {
  return Math.floor(xp / 100) + 1;
}

export function levelProgress(xp = 0) {
  return xp % 100;
}

export function assetUrl(path) {
  return new URL(path.replace(/^\//, ""), document.baseURI).href;
}

export function addStars(state, count, reason = "") {
  const safeCount = Math.max(0, Number(count) || 0);
  state.stats.stars += safeCount;
  state.stats.xp += safeCount * 10;
  const today = todayKey();
  state.starHistory[today] = (state.starHistory[today] || 0) + safeCount;
  saveState(state);
  if (safeCount > 0) {
    document.dispatchEvent(new CustomEvent("milo:stars", { detail: { count: safeCount, reason } }));
  }
  return safeCount;
}

export function recordDaily(state, key, amount = 1) {
  if (!(key in state.daily)) return [];
  state.daily[key] = Math.max(0, Number(state.daily[key]) || 0) + amount;
  const newlyCompleted = [];
  for (const mission of dailyMissions) {
    if (state.daily[mission.id] >= mission.target && !state.daily.claimed.includes(mission.id)) {
      state.daily.claimed.push(mission.id);
      newlyCompleted.push(mission);
      addStars(state, 2, `daily:${mission.id}`);
    }
  }
  saveState(state);
  return newlyCompleted;
}

export function awardBadge(state, id) {
  if (!id || state.badges.includes(id)) return false;
  state.badges.push(id);
  addStars(state, 3, `badge:${id}`);
  saveState(state);
  return true;
}

export function addWordsToBook(state, words = []) {
  const existing = new Set(state.wordBook.map((item) => item.word));
  for (const item of words) {
    if (!item?.word || existing.has(item.word)) continue;
    state.wordBook.push({
      word: item.word,
      zh: item.zh,
      emoji: item.emoji,
      ipa: item.ipa,
      learnedAt: todayKey()
    });
    existing.add(item.word);
  }
  saveState(state);
}

export function matchesGroups(transcript, groups = []) {
  const normalized = normalizeText(transcript);
  if (!normalized) return false;
  return groups.some((group) => {
    const phrases = Array.isArray(group) ? [group.join(" ")] : [String(group)];
    const tokens = Array.isArray(group) ? group.map(normalizeText) : [normalizeText(group)];
    if (phrases.some((phrase) => normalized.includes(phrase))) return true;
    return tokens.length > 1 && tokens.every((token) => normalized.split(" ").includes(token));
  });
}

export function similarityScore(transcript, target) {
  const heardWords = new Set(normalizeText(transcript).split(" ").filter(Boolean));
  const targetWords = normalizeText(target).split(" ").filter(Boolean);
  if (!targetWords.length) return 0;
  const matches = targetWords.filter((word) => heardWords.has(word)).length;
  return Math.round((matches / targetWords.length) * 100);
}

/* ---------- Audio ---------- */

let currentAudio = null;
let currentAudioMeta = null;
let currentResolve = null;
let currentObjectUrl = "";

function releaseCurrentObjectUrl() {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = "";
  }
}

export function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
    currentAudioMeta = null;
    document.dispatchEvent(new CustomEvent("milo:audio", { detail: { state: "stopped" } }));
    currentResolve?.();
    currentResolve = null;
  }
  releaseCurrentObjectUrl();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

export function playAudio(file, options = {}) {
  const { onStart, onEnd, onError, rate = 1, loop = false } = options;
  stopAudio();
  const isBlob = typeof Blob !== "undefined" && file instanceof Blob;
  const src = isBlob
    ? URL.createObjectURL(file)
    : (/^(https?:|\.?\/)/.test(file) ? file : `./public/audio/${file}`);
  if (isBlob) currentObjectUrl = src;
  const audio = new Audio(isBlob ? src : assetUrl(src));
  audio.preload = "auto";
  audio.playbackRate = rate;
  audio.loop = loop;
  currentAudio = audio;
  currentAudioMeta = { src, options, isBlob };

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (currentAudio === audio) {
        currentAudio = null;
        currentAudioMeta = null;
        releaseCurrentObjectUrl();
      }
      currentResolve = null;
      onEnd?.();
      document.dispatchEvent(new CustomEvent("milo:audio", { detail: { state: "ended", src } }));
      resolve(true);
    };
    currentResolve = finish;
    audio.addEventListener("playing", () => {
      onStart?.();
      document.dispatchEvent(new CustomEvent("milo:audio", { detail: { state: "playing", src } }));
    }, { once: true });
    audio.addEventListener("ended", finish, { once: true });
    audio.addEventListener("error", () => {
      if (settled) return;
      settled = true;
      if (currentAudio === audio) currentAudio = null;
      if (currentAudioMeta?.src === src) {
        currentAudioMeta = null;
        releaseCurrentObjectUrl();
      }
      currentResolve = null;
      onError?.(new Error(`Audio failed: ${src}`));
      document.dispatchEvent(new CustomEvent("milo:audio", { detail: { state: "error", src } }));
      resolve(false);
    }, { once: true });
    audio.play().catch((error) => {
      if (settled) return;
      settled = true;
      if (currentAudio === audio) currentAudio = null;
      if (currentAudioMeta?.src === src) {
        currentAudioMeta = null;
        releaseCurrentObjectUrl();
      }
      currentResolve = null;
      onError?.(error);
      document.dispatchEvent(new CustomEvent("milo:audio", { detail: { state: "error", src } }));
      resolve(false);
    });
  });
}

export function isAudioPlaying() {
  return Boolean(currentAudio && !currentAudio.paused);
}

export function getCurrentAudioSrc() {
  return currentAudioMeta?.src || "";
}

let cachedVoices = [];

function refreshVoices() {
  if (!("speechSynthesis" in window)) return;
  cachedVoices = window.speechSynthesis.getVoices() || [];
}

if ("speechSynthesis" in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
}

function pickVoice(lang = "en-US") {
  if (!cachedVoices.length) refreshVoices();
  const normalized = lang.toLowerCase();
  const preferred = [
    /Samantha/i, /Ava/i, /Allison/i, /Aria/i, /Jenny/i, /Google US English/i,
    /Microsoft.*English/i, /Karen/i, /Daniel/i
  ];
  const exact = cachedVoices.filter((voice) => voice.lang?.toLowerCase().replace("_", "-") === normalized);
  for (const pattern of preferred) {
    const found = exact.find((voice) => pattern.test(voice.name));
    if (found) return found;
  }
  return exact[0] || cachedVoices.find((voice) => voice.lang?.toLowerCase().startsWith(normalized.split("-")[0])) || null;
}

export function speakText(text, options = {}) {
  const { lang = "en-US", rate = 0.88, onStart, onEnd, onError } = options;
  if (!("speechSynthesis" in window) || !text) {
    onError?.(new Error("Speech synthesis unavailable"));
    return Promise.resolve(false);
  }
  stopAudio();
  const utterance = new SpeechSynthesisUtterance(String(text));
  utterance.lang = lang;
  utterance.rate = rate;
  utterance.pitch = lang.startsWith("zh") ? 1.06 : 1.08;
  utterance.volume = 1;
  const voice = pickVoice(lang);
  if (voice) utterance.voice = voice;
  return new Promise((resolve) => {
    let settled = false;
    const finish = (success) => {
      if (settled) return;
      settled = true;
      currentResolve = null;
      if (success) onEnd?.();
      document.dispatchEvent(new CustomEvent("milo:audio", { detail: { state: success ? "ended" : "error", src: "tts" } }));
      resolve(success);
    };
    currentResolve = () => finish(false);
    utterance.onstart = () => {
      onStart?.();
      document.dispatchEvent(new CustomEvent("milo:audio", { detail: { state: "playing", src: "tts" } }));
    };
    utterance.onend = () => finish(true);
    utterance.onerror = (event) => {
      onError?.(event);
      finish(false);
    };
    window.speechSynthesis.speak(utterance);
  });
}

/* ---------- Speech recognition ---------- */

const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
let activeRecognition = null;
let activeStopTimer = null;

export function speechSupported() {
  return Boolean(SpeechRecognitionClass);
}

export function stopListening() {
  if (activeStopTimer) clearTimeout(activeStopTimer);
  activeStopTimer = null;
  if (activeRecognition) {
    try { activeRecognition.abort(); } catch { /* noop */ }
    activeRecognition = null;
  }
}

export function startListening(options = {}) {
  const { onStart, onInterim, onResult, onError, onEnd, timeout = 14000 } = options;
  if (!SpeechRecognitionClass) {
    onError?.(new Error("unsupported"));
    onEnd?.();
    return false;
  }
  stopAudio();
  stopListening();
  const recognition = new SpeechRecognitionClass();
  activeRecognition = recognition;
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 3;
  let resultHandled = false;
  let finalText = "";

  recognition.onstart = () => {
    onStart?.();
    document.dispatchEvent(new CustomEvent("milo:listening", { detail: { active: true } }));
  };
  recognition.onresult = (event) => {
    let interim = "";
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index];
      const text = result[0]?.transcript || "";
      if (result.isFinal) {
        finalText += `${text} `;
      } else {
        interim += text;
      }
    }
    if (interim) onInterim?.(interim.trim());
    if (finalText.trim() && !resultHandled) {
      resultHandled = true;
      const alternatives = [];
      const last = event.results[event.results.length - 1];
      for (let index = 0; index < Math.min(last.length, 3); index += 1) {
        if (last[index]?.transcript) alternatives.push(last[index].transcript);
      }
      onResult?.(finalText.trim(), alternatives);
    }
  };
  recognition.onerror = (event) => {
    if (event.error === "aborted") return;
    onError?.(event);
  };
  recognition.onend = () => {
    if (activeStopTimer) clearTimeout(activeStopTimer);
    activeStopTimer = null;
    if (activeRecognition === recognition) activeRecognition = null;
    document.dispatchEvent(new CustomEvent("milo:listening", { detail: { active: false } }));
    onEnd?.(finalText.trim());
  };
  try {
    recognition.start();
    activeStopTimer = setTimeout(() => {
      try { recognition.stop(); } catch { /* noop */ }
    }, timeout);
    return true;
  } catch (error) {
    activeRecognition = null;
    onError?.(error);
    onEnd?.();
    return false;
  }
}

/* ---------- Microphone recording for STT ---------- */

let activeRecording = null;

export function recordingSupported() {
  return Boolean(
    typeof navigator !== "undefined" &&
    navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== "undefined"
  );
}

export function isRecording() {
  return Boolean(activeRecording?.recorder && activeRecording.recorder.state !== "inactive");
}

export async function startRecording(options = {}) {
  const { onStart, onStop, onError, onEnd, timeout = 14000 } = options;
  cancelRecording();
  if (!recordingSupported()) {
    throw Object.assign(new Error("当前浏览器不支持麦克风录音"), { name: "UnsupportedError" });
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
  });
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus"
  ];
  const mimeType = candidates.find((type) => {
    try { return MediaRecorder.isTypeSupported(type); } catch { return false; }
  }) || "";
  let recorder;
  try {
    recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
  } catch (error) {
    stream.getTracks().forEach((track) => track.stop());
    throw error;
  }
  const recording = {
    recorder,
    stream,
    chunks: [],
    discard: false,
    stopped: false,
    timer: null
  };
  activeRecording = recording;
  recorder.addEventListener("dataavailable", (event) => {
    if (event.data?.size) recording.chunks.push(event.data);
  });
  recorder.addEventListener("stop", () => {
    if (recording.stopped) return;
    recording.stopped = true;
    if (recording.timer) clearTimeout(recording.timer);
    const chunks = recording.chunks.slice();
    const type = recorder.mimeType || mimeType || chunks[0]?.type || "audio/webm";
    recording.stream.getTracks().forEach((track) => track.stop());
    if (activeRecording === recording) activeRecording = null;
    if (recording.discard) return;
    const blob = new Blob(chunks, { type });
    if (!blob.size) {
      onError?.(Object.assign(new Error("录音内容为空，请靠近麦克风再试一次。"), { name: "EmptyRecordingError" }));
      onEnd?.();
      return;
    }
    onStop?.({ blob, mimeType: type });
  });
  recorder.addEventListener("error", (event) => {
    if (recording.timer) clearTimeout(recording.timer);
    recording.stream.getTracks().forEach((track) => track.stop());
    if (activeRecording === recording) activeRecording = null;
    if (!recording.discard) {
      onError?.(event.error || new Error("麦克风录音失败"));
      onEnd?.();
    }
  });
  await new Promise((resolve, reject) => {
    recorder.addEventListener("start", () => {
      onStart?.();
      document.dispatchEvent(new CustomEvent("milo:listening", { detail: { active: true, mode: "recording" } }));
      if (timeout > 0) {
        recording.timer = setTimeout(() => {
          if (activeRecording === recording && recorder.state !== "inactive") {
            try { recorder.stop(); } catch { /* noop */ }
          }
        }, timeout);
      }
      resolve(true);
    }, { once: true });
    recorder.addEventListener("error", (event) => reject(event.error || new Error("麦克风录音启动失败")), { once: true });
    try {
      recorder.start(250);
    } catch (error) {
      recording.stream.getTracks().forEach((track) => track.stop());
      if (activeRecording === recording) activeRecording = null;
      reject(error);
    }
  });
  return true;
}

export function stopRecording() {
  if (activeRecording?.recorder && activeRecording.recorder.state !== "inactive") {
    try { activeRecording.recorder.stop(); } catch { /* noop */ }
  }
}

export function cancelRecording() {
  if (!activeRecording) return;
  const recording = activeRecording;
  recording.discard = true;
  if (recording.timer) clearTimeout(recording.timer);
  if (recording.recorder.state !== "inactive") {
    try { recording.recorder.stop(); } catch { /* noop */ }
  } else {
    recording.stream.getTracks().forEach((track) => track.stop());
    activeRecording = null;
  }
}

/* ---------- Sound effects and celebration ---------- */

let audioContext = null;

export function playSfx(kind = "tap", soundEnabled = true) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const patterns = {
      tap: [[520, 0, 0.055]],
      listen: [[440, 0, 0.07], [660, 0.08, 0.1]],
      success: [[523.25, 0, 0.1], [659.25, 0.1, 0.11], [783.99, 0.21, 0.16]],
      star: [[783.99, 0, 0.08], [1046.5, 0.08, 0.14]],
      error: [[260, 0, 0.09], [220, 0.1, 0.13]],
      pop: [[700, 0, 0.05], [900, 0.045, 0.08]]
    };
    const notes = patterns[kind] || patterns.tap;
    for (const [frequency, delay, duration] of notes) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = kind === "error" ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + delay);
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.065, audioContext.currentTime + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + delay + duration);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(audioContext.currentTime + delay);
      oscillator.stop(audioContext.currentTime + delay + duration + 0.03);
    }
  } catch {
    // Sound effects are an enhancement only.
  }
}

export function launchConfetti(reducedMotion = false) {
  if (reducedMotion) return;
  const colors = ["#f47c5c", "#f6c453", "#2a9d8f", "#72b7cf", "#a78bda", "#f58fa1", "#fff8ec"];
  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  layer.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 42; index += 1) {
    const piece = document.createElement("i");
    piece.className = "confetti-piece";
    piece.style.setProperty("--x", `${Math.random() * 100}%`);
    piece.style.setProperty("--delay", `${Math.random() * 0.45}s`);
    piece.style.setProperty("--duration", `${1.8 + Math.random() * 1.4}s`);
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 180}px`);
    piece.style.setProperty("--spin", `${Math.random() * 720 - 360}deg`);
    piece.style.setProperty("--color", colors[index % colors.length]);
    piece.style.setProperty("--round", index % 3 === 0 ? "50%" : "3px");
    layer.appendChild(piece);
  }
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 3600);
}

export function showToast(message, tone = "default") {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const toast = document.createElement("div");
  toast.className = `toast toast-${tone}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  root.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  window.setTimeout(() => {
    toast.classList.remove("is-visible");
    window.setTimeout(() => toast.remove(), 240);
  }, 2600);
}

export function openModal(content, options = {}) {
  const root = document.getElementById("modal-root");
  if (!root) return;
  root.innerHTML = `<div class="modal-backdrop" data-modal-close="${options.dismissible === false ? "false" : "true"}"><div class="modal-shell ${options.className || ""}" role="dialog" aria-modal="true" aria-label="${escapeHtml(options.label || "弹窗")}" tabindex="-1">${content}</div></div>`;
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => {
    root.querySelector(".modal-backdrop")?.classList.add("is-open");
    const focusTarget = root.querySelector("[autofocus], button, input, select, textarea");
    focusTarget?.focus({ preventScroll: true });
  });
}

export function closeModal() {
  const root = document.getElementById("modal-root");
  if (!root) return;
  const backdrop = root.querySelector(".modal-backdrop");
  backdrop?.classList.remove("is-open");
  document.body.classList.remove("modal-open");
  window.setTimeout(() => { root.innerHTML = ""; }, 180);
}
