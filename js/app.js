import {
  units, phonics, dialogues, quickTopics, badges, dailyMissions, providers, ttsProviders, ttsVoices,
  sttProviders, sttLanguages, dailyPhrases
} from "./data.js";
import { icon } from "./icons.js";
import {
  loadState, saveState, resetState, escapeHtml, normalizeText, shuffle, dayOfYear,
  levelFromXp, levelProgress, assetUrl, addStars, recordDaily, awardBadge, addWordsToBook,
  matchesGroups, similarityScore, stopAudio, playAudio, speakText, speechSupported,
  stopListening, startListening, recordingSupported, startRecording, stopRecording, cancelRecording,
  playSfx, launchConfetti, showToast, openModal, closeModal,
  todayKey
} from "./core.js";
import { makeLocalReply, buildSystemPrompt, askLLM, synthesizeSpeech, transcribeSpeech } from "./chat.js";

let state = loadState();
const ui = {
  view: "home",
  sub: "",
  activeUnitId: null,
  unitTab: "words",
  activePhonicsId: "cat",
  builder: null,
  activeDialogueId: null,
  dialogue: null,
  practice: { key: "", status: "idle", heard: "", score: 0, message: "" },
  chatListening: false,
  chatInterim: "",
  chatBusy: false,
  ttsBusy: false,
  pendingChatPrompt: null,
  settingsTab: "learning",
  testingLLM: false,
  testingTTS: false,
  testingSTT: false,
  sttTestRecording: false,
  sttTestAbort: null,
  installPrompt: null,
  onboardingShown: false,
  lastRewardKey: ""
};
let activeVoiceSession = null;

function currentUnit() {
  return units.find((unit) => unit.id === ui.activeUnitId) || null;
}

function currentDialogue() {
  return dialogues.find((item) => item.id === ui.activeDialogueId) || null;
}

function activeRoot() {
  if (ui.view === "learn" && ui.sub) return "learn";
  if (ui.view === "roleplay" && ui.sub) return "roleplay";
  return ui.view;
}

function unitProgress(unitId) {
  const progress = state.stats.unitProgress?.[unitId] || {};
  return Object.values(progress).filter(Boolean).length;
}

function timeGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Good morning";
  if (hour < 18) return "Hello";
  return "Good evening";
}

function pageMeta() {
  const map = {
    home: "今日冒险 · Milo 英语星球",
    learn: "主题乐园 · Milo 英语星球",
    roleplay: "情景口语 · Milo 英语星球",
    chat: "和 Milo 聊聊 · Milo 英语星球",
    me: "我的星球 · Milo 英语星球"
  };
  if (ui.view === "learn" && currentUnit()) return `${currentUnit().titleZh} · Milo 英语星球`;
  if (ui.view === "roleplay" && currentDialogue()) return `${currentDialogue().title} · Milo 英语星球`;
  return map[ui.view] || map.home;
}

function navItems() {
  return [
    { id: "home", label: "首页", icon: "home" },
    { id: "learn", label: "学英语", icon: "book" },
    { id: "roleplay", label: "情景口语", icon: "game" },
    { id: "chat", label: "自由聊", icon: "message" },
    { id: "me", label: "我的星球", icon: "star" }
  ];
}

function renderShell() {
  const root = activeRoot();
  const nav = navItems();
  const desktopNav = nav.map((item) => `
    <button class="nav-link ${root === item.id ? "is-active" : ""}" data-action="navigate" data-route="${item.id}" type="button">
      ${icon(item.icon, 18)}
      <span>${item.label}</span>
    </button>`).join("");
  const mobileNav = nav.map((item) => `
    <button class="mobile-nav-link ${root === item.id ? "is-active" : ""}" data-action="navigate" data-route="${item.id}" type="button">
      <span class="mobile-nav-icon">${icon(item.icon, 21)}</span>
      <span>${item.label}</span>
    </button>`).join("");
  return `
    <div class="app-shell">
      <header class="topbar">
        <button class="brand" data-action="navigate" data-route="home" type="button" aria-label="回到 Milo 英语星球首页">
          <span class="brand-mark"><img src="./public/images/mascot-avatar.webp" alt="" onerror="this.src='./public/images/hero-milo.webp'" /></span>
          <span class="brand-copy"><strong>Milo 英语星球</strong><small>ENGLISH PLANET</small></span>
        </button>
        <nav class="desktop-nav" aria-label="主导航">${desktopNav}</nav>
        <div class="topbar-actions">
          <span class="stat-pill stat-streak" title="连续学习天数">${icon("flame", 17)}<b data-stat="streak">${state.stats.streak}</b><small>天</small></span>
          <span class="stat-pill stat-stars" title="我的星星">${icon("star", 17)}<b data-stat="stars">${state.stats.stars}</b></span>
          <button class="icon-button" data-action="open-settings" type="button" aria-label="家长中心与设置">${icon("settings", 20)}</button>
        </div>
      </header>
      <main id="main-content" class="main-content" tabindex="-1">${renderView()}</main>
      <nav class="mobile-nav" aria-label="移动端主导航">${mobileNav}</nav>
    </div>`;
}

function renderView() {
  if (ui.view === "learn") return ui.sub && currentUnit() ? renderUnit(currentUnit()) : renderLearn();
  if (ui.view === "roleplay") return ui.sub && currentDialogue() ? renderDialogue(currentDialogue()) : renderRoleplay();
  if (ui.view === "chat") return renderChat();
  if (ui.view === "me") return renderMe();
  return renderHome();
}

function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = renderShell();
  document.title = pageMeta();
  syncStatsUI();
  if (ui.view === "chat") scrollChatToBottom();
}

function syncStatsUI() {
  document.querySelectorAll('[data-stat="stars"]').forEach((node) => { node.textContent = state.stats.stars; });
  document.querySelectorAll('[data-stat="streak"]').forEach((node) => { node.textContent = state.stats.streak; });
  document.querySelectorAll('[data-stat="words"]').forEach((node) => { node.textContent = state.wordBook.length; });
  document.querySelectorAll('[data-stat="speaks"]').forEach((node) => { node.textContent = state.stats.totalSpeak; });
  document.querySelectorAll('[data-stat="dialogues"]').forEach((node) => { node.textContent = state.stats.dialoguesCompleted.length; });
}

/* ---------- Home ---------- */

function missionCard(mission) {
  const current = Math.min(mission.target, state.daily[mission.id] || 0);
  const done = current >= mission.target;
  const percent = Math.round((current / mission.target) * 100);
  return `
    <div class="mission-card ${done ? "is-done" : ""}">
      <div class="mission-emoji">${mission.emoji}</div>
      <div class="mission-copy">
        <div class="mission-title-row"><strong>${mission.title}</strong><span>${current}/${mission.target}</span></div>
        <p>${mission.desc}</p>
        <div class="mini-progress"><i style="width:${percent}%"></i></div>
      </div>
      <span class="mission-check">${done ? icon("check", 16) : icon("spark", 15)}</span>
    </div>`;
}

function unitCard(unit, compact = false) {
  const visited = unitProgress(unit.id);
  const percent = Math.round((visited / 3) * 100);
  const completed = state.stats.unitsCompleted?.includes(unit.id);
  return `
    <article class="unit-card accent-${unit.accent} ${compact ? "is-compact" : ""}">
      <button class="unit-card-hit" data-action="open-unit" data-id="${unit.id}" type="button" aria-label="打开 ${unit.titleZh}">
        <div class="unit-image-wrap">
          <img src="./public/images/${unit.scene}" alt="${escapeHtml(unit.titleZh)}场景插图" loading="lazy" />
          <span class="unit-number">${completed ? icon("check", 15) : `0${unit.number}`}</span>
          <span class="unit-visited">${completed ? "已完成" : visited ? `已探索 ${visited}/3` : unit.eyebrow}</span>
        </div>
        <div class="unit-card-body">
          <div class="unit-title-row">
            <div><h3>${unit.titleZh}</h3><p class="unit-en">${unit.title}</p></div>
            <span class="round-arrow">${icon("arrowRight", 18)}</span>
          </div>
          <p class="unit-desc">${unit.description}</p>
          <div class="unit-meta-row">
            <span>${icon("headphones", 14)} 6 个单词</span>
            <span>${icon("message", 14)} 1 组句型</span>
            <span>${icon("mic", 14)} 跟读挑战</span>
          </div>
          <div class="unit-progress-line"><i style="width:${percent}%"></i></div>
        </div>
      </button>
    </article>`;
}

function renderHome() {
  const phrase = dailyPhrases[dayOfYear() % dailyPhrases.length];
  const nextUnit = units.find((unit) => !state.stats.unitsCompleted?.includes(unit.id)) || units[0];
  const dailyDone = dailyMissions.filter((mission) => state.daily[mission.id] >= mission.target).length;
  const todayStars = state.starHistory[todayKey()] || 0;
  return `
    <div class="page home-page">
      <section class="hero-card">
        <div class="hero-copy">
          <span class="eyebrow-chip">${icon("sparkles", 15)} 为二年级小朋友准备的英语口语星球</span>
          <p class="hero-greeting">${timeGreeting()}, <span>${escapeHtml(state.profile.name)}</span>!</p>
          <h1>勇敢开口，<br /><em>每一次说话</em>都会发光。</h1>
          <p class="hero-sub">我是小狐狸 Milo。每天 10 分钟，和我一起学单词、练拼读、演情景，还可以用英语聊任何你感兴趣的话题。</p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-large" data-action="continue-learning" type="button">
              ${icon("playCircle", 21)} ${state.stats.unitsCompleted?.length ? "继续今天的冒险" : "开始今天的冒险"}
            </button>
            <button class="btn btn-ghost btn-large" data-action="start-chat" type="button">
              ${icon("mic", 20)} 和 Milo 聊聊
            </button>
          </div>
          <div class="hero-trust">
            <button class="audio-link" data-action="play-welcome" type="button">${icon("volume", 16)} 听听 Milo 的声音</button>
            <span class="trust-dot"></span>
            <span>${icon("shield", 15)} 无账号 · 进度只存本机</span>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-glow"></div>
          <img class="hero-image" src="./public/images/hero-milo.webp" alt="小狐狸 Milo 在魔法树屋旁挥手，邀请小朋友一起学英语" />
          <div class="float-card float-card-top">
            <span class="float-icon">${icon("flame", 18)}</span>
            <div><small>连续学习</small><strong>${state.stats.streak} 天啦</strong></div>
          </div>
          <div class="float-card float-card-bottom">
            <span class="float-icon yellow">${icon("star", 18)}</span>
            <div><small>今日收集</small><strong>+${todayStars} 颗星</strong></div>
          </div>
          <div class="hero-speech">Let's talk<br />and shine! <span>✦</span></div>
        </div>
      </section>

      <section class="home-overview">
        <div class="daily-section">
          <div class="section-heading">
            <div>
              <span class="section-kicker">TODAY'S LITTLE QUESTS</span>
              <h2>今日小小任务</h2>
            </div>
            <span class="soft-pill">${icon("sparkles", 14)} 已完成 ${dailyDone}/3 · 每项 +2 星</span>
          </div>
          <div class="mission-list">${dailyMissions.map(missionCard).join("")}</div>
        </div>
        <aside class="phrase-card">
          <div class="phrase-top">
            <span class="milo-mini"><img src="./public/images/mascot-avatar.webp" alt="" onerror="this.src='./public/images/hero-milo.webp'" /></span>
            <div><small>Milo 的今日能量句</small><strong>${phrase.emoji} ${phrase.en}</strong></div>
            <button class="icon-button light" data-action="speak-phrase" data-text="${escapeHtml(phrase.en)}" type="button" aria-label="播放今日能量句">${icon("volume", 18)}</button>
          </div>
          <p>${phrase.zh}</p>
          <div class="phrase-deco">✦</div>
        </aside>
      </section>

      <section class="home-section">
        <div class="section-heading">
          <div>
            <span class="section-kicker">SIX MAGIC WORLDS</span>
            <h2>今天想去哪里探险？</h2>
          </div>
          <button class="text-button" data-action="navigate" data-route="learn" type="button">查看全部主题 ${icon("arrowRight", 16)}</button>
        </div>
        <div class="unit-grid home-unit-grid">${units.map((unit) => unitCard(unit)).join("")}</div>
      </section>

      <section class="home-section chat-banner">
        <div class="chat-banner-copy">
          <span class="section-kicker light">ANY TOPIC, ANY TIME</span>
          <h2>“Milo，我想聊聊恐龙和太空！”</h2>
          <p>自由聊天模式随时在线。说英语、说中文都可以，Milo 会接住你的每一个奇思妙想，在聊天里悄悄教你更自然的表达。</p>
          <div class="topic-chips">
            ${quickTopics.slice(0, 4).map((topic) => `<button data-action="quick-chat" data-topic="${topic.id}" type="button">${topic.emoji} ${topic.label}</button>`).join("")}
          </div>
          <button class="btn btn-cream" data-action="start-chat" type="button">${icon("message", 18)} 开始自由聊天</button>
        </div>
        <div class="chat-banner-art">
          <div class="orbit orbit-one">A</div>
          <div class="orbit orbit-two">B</div>
          <div class="orbit orbit-three">?</div>
          <img src="./public/images/mascot-avatar.webp" alt="Milo 开心地等待和你聊天" onerror="this.src='./public/images/hero-milo.webp'" />
          <div class="banner-bubble">What do you want to talk about?</div>
        </div>
      </section>

      <section class="feature-strip" aria-label="产品特色">
        <div class="feature-item"><span>${icon("wave", 22)}</span><div><strong>语音跟读反馈</strong><p>说出声，Milo 会听懂并鼓励你</p></div></div>
        <div class="feature-item"><span>${icon("bot", 22)}</span><div><strong>可接入大模型</strong><p>支持 OpenAI 兼容接口，随时聊新话题</p></div></div>
        <div class="feature-item"><span>${icon("shield", 22)}</span><div><strong>儿童友好设计</strong><p>本地保存进度，家长可查看与重置</p></div></div>
        <div class="feature-item"><span>${icon("download", 22)}</span><div><strong>可安装为应用</strong><p>添加到桌面，随时随地打开</p></div></div>
      </section>
    </div>`;
}

/* ---------- Learn ---------- */

function renderLearn() {
  const completed = state.stats.unitsCompleted?.length || 0;
  const percent = Math.round((completed / units.length) * 100);
  return `
    <div class="page learn-page">
      <section class="page-heading">
        <div>
          <span class="section-kicker">LEARN & GROW</span>
          <h1>主题英语乐园</h1>
          <p>六个贴近二年级生活的主题，每个主题都包含单词、自然拼读、核心句型和开口练习。</p>
        </div>
        <div class="learning-summary-card">
          <div class="summary-ring" style="--progress:${percent}"><span>${percent}<small>%</small></span></div>
          <div><small>我的探索进度</small><strong>${completed} / ${units.length} 个主题完成</strong><p>${completed ? "继续保持，每一次开口都算数！" : "选一个喜欢的主题开始吧！"}</p></div>
        </div>
      </section>

      <div class="learn-guide">
        <div><span>1</span><strong>听一听</strong><small>高保真示范音频</small></div>
        <i>${icon("arrowRight", 18)}</i>
        <div><span>2</span><strong>拆一拆</strong><small>拼读与句型小秘密</small></div>
        <i>${icon("arrowRight", 18)}</i>
        <div><span>3</span><strong>大声说</strong><small>语音识别 + 温柔反馈</small></div>
        <i>${icon("arrowRight", 18)}</i>
        <div><span>4</span><strong>去闯关</strong><small>在情景剧场用起来</small></div>
      </div>

      <div class="unit-grid learn-unit-grid">${units.map((unit) => unitCard(unit)).join("")}</div>

      <section class="learn-note">
        <span class="note-emoji">💡</span>
        <div><strong>给小小学习者的建议</strong><p>每次学习 10–15 分钟就够啦。先听 Milo 说，再大胆模仿；说错完全没关系，Milo 更在意你有没有勇敢开口。</p></div>
      </section>
    </div>`;
}

function ensureBuilder(unit) {
  if (!ui.builder || ui.builder.unitId !== unit.id) {
    ui.builder = {
      unitId: unit.id,
      pool: shuffle(unit.builder.tokens),
      selected: [],
      solved: false,
      tries: 0,
      message: ""
    };
  }
}

function resetBuilder(unit) {
  ui.builder = {
    unitId: unit.id,
    pool: shuffle(unit.builder.tokens),
    selected: [],
    solved: false,
    tries: 0,
    message: ""
  };
}

function renderPracticeCard({ key, target, zh, groups, title, subtitle, actionLabel = "我来读", extraClass = "" }) {
  const active = ui.practice.key === key;
  const status = active ? ui.practice.status : "idle";
  const heard = active ? ui.practice.heard : "";
  const message = active ? ui.practice.message : "";
  const listening = status === "listening";
  return `
    <div class="practice-card ${status === "success" ? "is-success" : ""} ${status === "try" ? "is-try" : ""} ${extraClass}" data-practice-key="${key}">
      <div class="practice-head">
        <div><small>${escapeHtml(subtitle || "SPEAK IT OUT")}</small><h3>${escapeHtml(title || "轮到你大声说")}</h3></div>
        <span class="practice-badge">${icon("sparkles", 14)} 开口 +2 星</span>
      </div>
      <div class="practice-target">
        <div>
          <strong>${escapeHtml(target)}</strong>
          <p>${escapeHtml(zh)}</p>
        </div>
        <button class="icon-button soft" data-action="speak-practice-sample" data-text="${escapeHtml(target)}" type="button" aria-label="听示范">${icon("volume", 19)}</button>
      </div>
      <div class="practice-controls">
        <button class="mic-button ${listening ? "is-listening" : ""}" data-action="start-practice" data-key="${escapeHtml(key)}" data-target="${escapeHtml(target)}" data-zh="${escapeHtml(zh)}" data-groups="${escapeHtml(JSON.stringify(groups))}" type="button">
          <span class="mic-rings"></span>
          ${icon("mic", 25)}
        </button>
        <div class="practice-copy">
          <strong>${listening ? (heard.includes("识别") ? "正在用 STT 大模型识别…" : "Milo 正在认真听…") : status === "success" ? "说得真棒！" : status === "try" ? "快接近啦，再试一次！" : "点一下麦克风，大声读出来"}</strong>
          <p data-practice-live>${escapeHtml(listening ? (heard || "请用自然的声音说英语…") : heard ? `我听到：${heard}` : message || "不用追求完美，敢开口就是进步。")}</p>
        </div>
        <button class="btn btn-soft btn-small" data-action="self-report-practice" data-key="${escapeHtml(key)}" data-target="${escapeHtml(target)}" data-zh="${escapeHtml(zh)}" data-groups="${escapeHtml(JSON.stringify(groups))}" type="button">${actionLabel}</button>
      </div>
      ${status === "success" ? `<div class="practice-feedback success">${icon("check", 18)} <span>${escapeHtml(message || "我听清楚啦！继续保持这样清楚、自信的声音。")}</span></div>` : ""}
      ${status === "try" ? `<div class="practice-feedback try">${icon("rotate", 18)} <span>${escapeHtml(message || "可以再听一遍示范，然后慢慢说。")}</span></div>` : ""}
      ${!voiceInputSupported() ? `<p class="support-note">${icon("info", 14)} ${sttReady() ? "当前浏览器不支持麦克风录音，请使用 Chrome / Edge / Safari" : "当前浏览器不支持语音识别，可以使用 Chrome / Edge"}，或点“${actionLabel}”继续学习。</p>` : ""}
    </div>`;
}

function renderUnit(unit) {
  ensureBuilder(unit);
  const selectedPhonics = phonics.find((item) => item.id === ui.activePhonicsId) || phonics[0];
  const tabs = [
    { id: "words", label: "单词与跟读", icon: "headphones" },
    { id: "phonics", label: "自然拼读", icon: "sparkles" },
    { id: "sentences", label: "句型与造句", icon: "message" }
  ];
  const matchingDialogue = dialogues.find((item) => item.id === unit.id);
  const tabContent = ui.unitTab === "phonics"
    ? renderPhonicsTab(unit, selectedPhonics)
    : ui.unitTab === "sentences"
      ? renderSentencesTab(unit)
      : renderWordsTab(unit);
  return `
    <div class="page unit-page accent-${unit.accent}">
      <button class="back-link" data-action="navigate" data-route="learn" type="button">${icon("arrowLeft", 17)} 返回主题乐园</button>
      <section class="unit-hero">
        <div class="unit-hero-art">
          <img src="./public/images/${unit.scene}" alt="${escapeHtml(unit.titleZh)}主题插图" />
          <div class="unit-hero-overlay"></div>
        </div>
        <div class="unit-hero-copy">
          <span class="eyebrow-chip">UNIT 0${unit.number} · ${unit.eyebrow}</span>
          <h1>${unit.titleZh} <span>${unit.title}</span></h1>
          <p>${unit.description}</p>
          <div class="unit-goal"><span>${icon("target", 18)}</span><div><small>本关小目标</small><strong>${unit.goal}</strong></div></div>
          <div class="unit-hero-actions">
            <button class="btn btn-primary" data-action="play-unit-audio" data-audio="${unit.audio}" data-label="主题词汇" type="button">${icon("playCircle", 20)} 听主题词汇</button>
            <button class="btn btn-cream" data-action="play-unit-audio" data-audio="${unit.extraAudio}" data-label="重点句型" type="button">${icon("headphones", 18)} 听重点句型</button>
            ${matchingDialogue ? `<button class="btn btn-ghost-light" data-action="open-dialogue" data-id="${matchingDialogue.id}" type="button">${icon("game", 18)} 去情景剧场</button>` : `<button class="btn btn-ghost-light" data-action="start-chat" type="button">${icon("message", 18)} 和 Milo 聊聊</button>`}
          </div>
        </div>
      </section>

      <div class="unit-tabs" role="tablist" aria-label="学习模块">
        ${tabs.map((tab) => `<button class="unit-tab ${ui.unitTab === tab.id ? "is-active" : ""}" data-action="set-unit-tab" data-tab="${tab.id}" role="tab" aria-selected="${ui.unitTab === tab.id}" type="button">${icon(tab.icon, 18)} ${tab.label}</button>`).join("")}
        <span class="unit-tab-progress">${icon("sparkles", 14)} 已探索 ${unitProgress(unit.id)}/3 个模块</span>
      </div>

      <div class="unit-tab-content">${tabContent}</div>
    </div>`;
}

function renderWordsTab(unit) {
  const practice = unit.practice[0];
  return `
    <section class="lesson-section">
      <div class="lesson-intro">
        <div>
          <span class="section-kicker">WORD TREASURE</span>
          <h2>今天要收藏的 6 个单词</h2>
          <p>点小喇叭听每个单词，再用下方跟读卡大声说出来。单词会自动进入“我的星球”词库。</p>
        </div>
        <button class="audio-pill" data-action="play-unit-audio" data-audio="${unit.audio}" data-label="单词朗读" type="button">${icon("volume", 19)} <span><small>LISTEN</small>听 Milo 读一遍</span></button>
      </div>
      <div class="word-grid">
        ${unit.words.map((item, index) => `
          <article class="word-card" style="--delay:${index * 45}ms">
            <div class="word-emoji">${item.emoji}</div>
            <div class="word-main">
              <div class="word-line"><h3>${item.word}</h3><button class="mini-speak" data-action="speak-word" data-word="${escapeHtml(item.word)}" type="button" aria-label="播放 ${escapeHtml(item.word)}">${icon("volume", 17)}</button></div>
              <span class="ipa">${item.ipa}</span>
              <p class="word-zh">${item.zh}</p>
              <div class="example-row"><span>${item.example}</span><small>${item.exampleZh}</small></div>
            </div>
          </article>`).join("")}
      </div>
      ${renderPracticeCard({
        key: `word:${unit.id}:${practice.en}`,
        target: practice.en,
        zh: practice.zh,
        groups: practice.groups,
        title: "把今天的第一句说出来",
        subtitle: "YOUR TURN TO SPEAK",
        actionLabel: "我大声读过啦"
      })}
      <div class="tip-card"><span>${icon("wand", 20)}</span><div><strong>Milo 的小秘诀</strong><p>${unit.tip}</p></div></div>
    </section>`;
}

function renderPhonicsTab(unit, selected) {
  return `
    <section class="lesson-section">
      <div class="lesson-intro">
        <div>
          <span class="section-kicker">SOUND MAGIC</span>
          <h2>把声音拼在一起，就是单词！</h2>
          <p>先听每个字母的短音，再慢慢连起来。点击左边的小卡片，换一个拼读魔法。</p>
        </div>
        <button class="audio-pill" data-action="play-phonics-intro" type="button">${icon("volume", 19)} <span><small>BLEND WITH MILO</small>听拼读总动员</span></button>
      </div>
      <div class="phonics-layout">
        <div class="phonics-list" role="tablist" aria-label="拼读单词">
          ${phonics.map((item) => `
            <button class="phonics-list-item ${item.id === selected.id ? "is-active" : ""}" data-action="select-phonics" data-id="${item.id}" type="button">
              <span class="phonics-list-emoji">${item.emoji}</span>
              <span><strong>${item.word}</strong><small>${item.sound} · ${item.zh}</small></span>
              ${icon("chevronRight", 17)}
            </button>`).join("")}
        </div>
        <div class="phonics-stage">
          <div class="stage-top">
            <span class="stage-emoji">${selected.emoji}</span>
            <div><small>${selected.soundName}</small><strong>${selected.sound}</strong></div>
          </div>
          <div class="blend-row ${ui.phonicsAnimating ? "is-animating" : ""}" data-phonics-row>
            ${selected.letters.map((letter, index) => `<span class="letter-tile" style="--i:${index}">${letter}</span>${index < selected.letters.length - 1 ? `<span class="blend-plus" style="--i:${index}">+</span>` : ""}`).join("")}
            <span class="blend-arrow" style="--i:${selected.letters.length}">${icon("arrowRight", 26)}</span>
            <span class="word-result" style="--i:${selected.letters.length + 1}">${selected.word}</span>
          </div>
          <p class="phonics-tip">${selected.tip}</p>
          <div class="phonics-actions">
            <button class="btn btn-primary" data-action="play-phonics" data-audio="${selected.audio}" data-word="${selected.word}" type="button">${icon("volume", 19)} 听一听</button>
            <button class="btn btn-soft" data-action="replay-blend" type="button">${icon("sparkles", 18)} 看慢动作拼读</button>
          </div>
          ${renderPracticeCard({
            key: `phonics:${selected.id}`,
            target: selected.word,
            zh: selected.zh,
            groups: [[selected.word]],
            title: `跟我拼一拼：${selected.word}`,
            subtitle: "PHONICS CHALLENGE",
            actionLabel: "我拼读好啦",
            extraClass: "practice-inline"
          })}
        </div>
      </div>
    </section>`;
}

function renderSentencesTab(unit) {
  const builder = ui.builder;
  const practice = unit.practice[1] || unit.practice[0];
  return `
    <section class="lesson-section">
      <div class="lesson-intro">
        <div>
          <span class="section-kicker">SENTENCE POWER</span>
          <h2>把句子变成你的英语超能力</h2>
          <p>先听清楚，再把打乱的单词排成完整句子。最后大声说出今天的重点句。</p>
        </div>
        <button class="audio-pill" data-action="play-unit-audio" data-audio="${unit.extraAudio}" data-label="重点句型" type="button">${icon("volume", 19)} <span><small>LISTEN & REPEAT</small>听重点句型</span></button>
      </div>
      <div class="sentence-layout">
        <div class="sentence-list-card">
          <div class="card-label">${icon("message", 16)} 本关核心句型</div>
          ${unit.sentences.map((sentence, index) => `
            <div class="sentence-row">
              <span class="sentence-index">0${index + 1}</span>
              <div><strong>${sentence.en}</strong><p>${sentence.zh}</p></div>
              <button class="mini-speak" data-action="speak-sentence" data-text="${escapeHtml(sentence.en)}" type="button" aria-label="播放句子">${icon("volume", 17)}</button>
            </div>`).join("")}
        </div>
        <div class="builder-card ${builder.solved ? "is-solved" : ""}">
          <div class="builder-head">
            <div><span class="card-label">${icon("game", 16)} 句子建筑师</span><h3>${builder.solved ? "句子拼对啦！" : "把单词放进正确的位置"}</h3></div>
            <button class="icon-button soft" data-action="play-builder-answer" type="button" aria-label="播放完整句子">${icon("volume", 18)}</button>
          </div>
          <div class="builder-answer-slot" data-builder-answer>
            ${builder.selected.length ? builder.selected.map((token, index) => `<button class="word-token is-placed" data-action="remove-builder-token" data-index="${index}" type="button">${escapeHtml(token)}</button>`).join("") : `<span class="builder-placeholder">点下面的单词，把句子排好…</span>`}
          </div>
          <div class="builder-pool">
            ${builder.pool.map((token, index) => {
              const usedCount = builder.selected.filter((item) => item === token).length;
              const totalCount = builder.pool.filter((item) => item === token).length;
              const used = usedCount >= totalCount;
              return `<button class="word-token ${used ? "is-used" : ""}" data-action="add-builder-token" data-index="${index}" data-token="${escapeHtml(token)}" type="button" ${used ? "disabled" : ""}>${escapeHtml(token)}</button>`;
            }).join("")}
          </div>
          ${builder.message ? `<div class="builder-message ${builder.solved ? "success" : "try"}">${builder.solved ? icon("check", 18) : icon("rotate", 18)} ${escapeHtml(builder.message)}</div>` : ""}
          <div class="builder-actions">
            <button class="btn btn-soft btn-small" data-action="clear-builder" type="button">${icon("rotate", 16)} 重新排</button>
            <button class="btn btn-primary btn-small" data-action="check-builder" type="button">${icon("check", 17)} ${builder.solved ? "再听一遍" : "检查句子"}</button>
          </div>
        </div>
      </div>
      ${renderPracticeCard({
        key: `sentence:${unit.id}:${practice.en}`,
        target: practice.en,
        zh: practice.zh,
        groups: practice.groups,
        title: "现在，把重点句大声说给 Milo 听",
        subtitle: "SPEAK THE PATTERN",
        actionLabel: "我大声读过啦"
      })}
    </section>`;
}

/* ---------- Roleplay ---------- */

function initDialogue(dialogue) {
  ui.activeDialogueId = dialogue.id;
  ui.dialogue = {
    id: dialogue.id,
    index: 0,
    feedback: null,
    history: [],
    completed: false,
    listening: false,
    interim: "",
    attempts: 0,
    rewardShown: false
  };
}

function ensureDialogue(dialogue) {
  if (!ui.dialogue || ui.dialogue.id !== dialogue.id) initDialogue(dialogue);
}

function renderRoleplay() {
  const completedCount = state.stats.dialoguesCompleted?.length || 0;
  return `
    <div class="page roleplay-page">
      <section class="page-heading roleplay-heading">
        <div>
          <span class="section-kicker">ROLEPLAY THEATRE</span>
          <h1>情景口语剧场</h1>
          <p>戴上想象力的帽子，走进四个真实又有趣的小场景。先听 Milo 怎么说，再轮到你大声回应。</p>
        </div>
        <div class="theatre-ticket">
          <span>${icon("game", 24)}</span>
          <div><small>我的剧场徽章</small><strong>${completedCount} / ${dialogues.length} 场完成</strong><p>${completedCount === dialogues.length ? "四场全部演完，太了不起了！" : "每一场都有 4 轮开口机会"}</p></div>
        </div>
      </section>
      <div class="roleplay-tips">
        <span>${icon("headphones", 17)} 先认真听</span><i>→</i>
        <span>${icon("mic", 17)} 再大声说</span><i>→</i>
        <span>${icon("sparkles", 17)} 说错也没关系</span>
      </div>
      <div class="dialogue-grid">
        ${dialogues.map((dialogue) => {
          const completed = state.stats.dialoguesCompleted?.includes(dialogue.id);
          return `
            <article class="dialogue-card accent-${dialogue.accent} ${completed ? "is-completed" : ""}">
              <div class="dialogue-image">
                <img src="./public/images/${dialogue.scene}" alt="${escapeHtml(dialogue.title)}场景" loading="lazy" />
                <span class="dialogue-status">${completed ? `${icon("check", 14)} 已完成` : `${icon("mic", 14)} 4 轮对话`}</span>
                <span class="dialogue-scene-tag">${dialogue.subtitle.split("·")[0].trim()}</span>
              </div>
              <div class="dialogue-card-body">
                <div class="dialogue-card-top"><span class="badge-preview">${dialogue.badge}</span><span class="xp-preview">${icon("star", 14)} +${Math.round(dialogue.xp / 5)} 星</span></div>
                <h2>${dialogue.title}</h2>
                <p class="dialogue-subtitle">${dialogue.titleZh} · ${dialogue.subtitle.split("·")[1]?.trim() || "情景对话"}</p>
                <p class="dialogue-intro">${dialogue.intro}</p>
                <button class="btn ${completed ? "btn-soft" : "btn-primary"} btn-full" data-action="open-dialogue" data-id="${dialogue.id}" type="button">
                  ${completed ? `${icon("rotate", 18)} 再演一次` : `${icon("playCircle", 19)} 进入剧场`}
                </button>
              </div>
            </article>`;
        }).join("")}
      </div>
      <section class="roleplay-note">
        <img src="./public/images/mascot-avatar.webp" alt="" onerror="this.src='./public/images/hero-milo.webp'" />
        <div><strong>没有麦克风也能玩吗？</strong><p>当然可以！每个问题下面都有 3 个回应按钮，先听一听、选一选，再试着跟读。有麦克风时，Milo 会更喜欢听到你的真实声音哦。</p></div>
      </section>
    </div>`;
}

function renderDialogueComplete(dialogue) {
  return `
    <div class="page dialogue-page accent-${dialogue.accent}">
      <button class="back-link" data-action="navigate" data-route="roleplay" type="button">${icon("arrowLeft", 17)} 返回情景剧场</button>
      <section class="dialogue-complete-card">
        <div class="complete-art">
          <img src="./public/images/${dialogue.scene}" alt="${escapeHtml(dialogue.title)}完成场景" />
          <div class="complete-stamp">${icon("award", 38)}<span>WELL DONE</span></div>
        </div>
        <div class="complete-copy">
          <span class="eyebrow-chip">${icon("sparkles", 15)} 剧场挑战完成</span>
          <h1>${dialogue.title}，<br /><em>你演得真棒！</em></h1>
          <p>你完成了 4 轮真实英语对话，获得了「${dialogue.badge}」徽章。每一个认真说出的句子，都让你的英语声音更响亮了一点。</p>
          <div class="complete-stats">
            <div><strong>4</strong><small>轮开口对话</small></div>
            <div><strong>+${Math.round(dialogue.xp / 5)}</strong><small>颗星星奖励</small></div>
            <div><strong>1</strong><small>枚新徽章</small></div>
          </div>
          <div class="complete-actions">
            <button class="btn btn-primary" data-action="replay-dialogue" data-id="${dialogue.id}" type="button">${icon("rotate", 18)} 再演一次</button>
            <button class="btn btn-soft" data-action="navigate" data-route="roleplay" type="button">${icon("game", 18)} 换个场景</button>
            <button class="btn btn-ghost" data-action="start-chat" type="button">${icon("message", 18)} 去自由聊</button>
          </div>
        </div>
      </section>
    </div>`;
}

function renderDialogue(dialogue) {
  ensureDialogue(dialogue);
  const ds = ui.dialogue;
  if (ds.completed) return renderDialogueComplete(dialogue);
  const turn = dialogue.turns[ds.index];
  const total = dialogue.turns.length;
  const isLast = ds.index === total - 1;
  const progress = Math.round((ds.index / total) * 100);
  const feedback = ds.feedback;
  return `
    <div class="page dialogue-page accent-${dialogue.accent}">
      <button class="back-link" data-action="navigate" data-route="roleplay" type="button">${icon("arrowLeft", 17)} 返回情景剧场</button>
      <div class="dialogue-topline">
        <div><span class="section-kicker">${dialogue.subtitle.toUpperCase()}</span><h1>${dialogue.title}</h1></div>
        <div class="dialogue-progress-wrap">
          <span>第 ${ds.index + 1} / ${total} 轮</span>
          <div class="dialogue-progress"><i style="width:${progress}%"></i></div>
        </div>
      </div>
      <section class="dialogue-stage">
        <div class="dialogue-scene-panel">
          <img src="./public/images/${dialogue.scene}" alt="${escapeHtml(dialogue.title)}场景" />
          <div class="scene-shade"></div>
          <div class="scene-character ${ds.listening ? "is-listening" : ""}">
            <span class="scene-mic-ring"></span>
            <img src="./public/images/mascot-avatar.webp" alt="Milo" onerror="this.src='./public/images/hero-milo.webp'" />
          </div>
          <div class="scene-caption"><strong>${dialogue.titleZh}</strong><span>${dialogue.intro}</span></div>
          <div class="scene-steps" aria-label="对话进度">
            ${dialogue.turns.map((_, index) => `<span class="${index < ds.index ? "is-done" : index === ds.index ? "is-current" : ""}">${index < ds.index ? icon("check", 13) : index + 1}</span>`).join("")}
          </div>
        </div>
        <div class="dialogue-chat-panel">
          <div class="milo-turn">
            <div class="turn-avatar"><img src="./public/images/mascot-avatar.webp" alt="" onerror="this.src='./public/images/hero-milo.webp'" /><span class="online-dot"></span></div>
            <div class="turn-content">
              <div class="turn-name-row"><strong>Milo</strong><button class="listen-chip" data-action="play-dialogue-turn" type="button">${icon("volume", 15)} 再听一遍</button></div>
              <div class="speech-bubble">
                <p class="speech-en">${turn.milo}</p>
                <p class="speech-zh">${turn.zh}</p>
              </div>
            </div>
          </div>

          ${feedback ? `
            <div class="dialogue-feedback ${feedback.tone}">
              <span class="feedback-icon">${feedback.tone === "success" ? icon("sparkles", 22) : icon("heart", 22)}</span>
              <div><strong>${feedback.title}</strong><p>${feedback.text}</p>${feedback.sample ? `<button class="sample-line" data-action="speak-dialogue-sample" data-text="${escapeHtml(feedback.sample)}" type="button">${icon("volume", 15)} 听正确示范：${escapeHtml(feedback.sample)}</button>` : ""}</div>
              ${feedback.tone === "success" ? `<button class="btn btn-primary btn-small" data-action="dialogue-next" type="button">${isLast ? "领取奖励" : "下一句"} ${icon("arrowRight", 16)}</button>` : ""}
            </div>` : `
            <div class="your-turn-card">
              <div class="your-turn-head">
                <div><span class="step-label">YOUR TURN</span><h3>轮到你啦！</h3></div>
                <button class="sample-listen" data-action="speak-dialogue-sample" data-text="${escapeHtml(turn.sample)}" type="button">${icon("volume", 16)} 听示范</button>
              </div>
              <p class="turn-prompt">${turn.prompt}</p>
              <div class="sample-sentence"><span>可以这样说</span><strong>${turn.sample}</strong></div>
              <div class="dialogue-mic-row">
                <button class="mic-button large ${ds.listening ? "is-listening" : ""}" data-action="dialogue-listen" type="button" aria-label="按住或点击开始说话">
                  <span class="mic-rings"></span>${icon("mic", 30)}
                </button>
                <div class="mic-copy">
                  <strong>${ds.listening ? (ds.interim.includes("识别") ? "正在用 STT 大模型识别…" : "我在认真听你说…") : "点一下麦克风，大声说英语"}</strong>
                  <p data-live-transcript>${escapeHtml(ds.listening ? (ds.interim || (sttReady() ? "请说英语，说完再点一次麦克风结束。" : "请用自然的声音说出来…")) : "紧张也没关系，先深呼吸，再慢慢说。")}</p>
                  ${!voiceInputSupported() ? `<small class="support-note">${icon("info", 13)} ${sttReady() ? "此浏览器不支持麦克风录音" : "此浏览器不支持语音识别"}，可以点下面的回应按钮继续。</small>` : ""}
                </div>
              </div>
            </div>`}

          <div class="response-options">
            <div class="options-label"><span>不想用麦克风？点一句来回应</span><small>A / B / C</small></div>
            ${turn.options.map((option, index) => `
              <button class="response-option" data-action="dialogue-option" data-index="${index}" type="button">
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span>${option.text}</span>
                ${icon("chevronRight", 17)}
              </button>`).join("")}
          </div>
          <div class="dialogue-panel-foot">
            <span>${icon("shield", 14)} 说错完全没关系，Milo 会温柔地提示你。</span>
            <button class="text-button small" data-action="restart-dialogue" type="button">${icon("rotate", 14)} 从头开始</button>
          </div>
        </div>
      </section>
    </div>`;
}

/* ---------- Free chat ---------- */

function ensureChat() {
  if (!state.chatHistory.length) {
    state.chatHistory.push({
      id: `m-${Date.now()}`,
      role: "assistant",
      en: "Hi! I'm Milo. What would you like to talk about today? Animals, space, food, or anything you like?",
      zh: "嗨！我是米洛。今天想聊些什么？动物、太空、美食，或者任何你喜欢的话题都可以！",
      audio: "chat-open.mp3",
      suggestions: ["Let's talk about animals!", "I like space.", "Tell me a story!"],
      source: "local"
    });
    saveState(state);
  }
}

function llmReady() {
  return Boolean(state.llm?.enabled && state.llm?.baseUrl && state.llm?.model);
}

function ttsResolvedConfig() {
  const tts = state.tts || {};
  const baseUrl = String(tts.baseUrl || "").replace(/\/+$/, "");
  const llmBaseUrl = String(state.llm?.baseUrl || "").replace(/\/+$/, "");
  const apiKey = tts.apiKey || (baseUrl && baseUrl === llmBaseUrl ? state.llm?.apiKey : "");
  return { ...tts, baseUrl, apiKey };
}

function ttsReady() {
  const tts = ttsResolvedConfig();
  return Boolean(
    tts.enabled && tts.baseUrl && tts.model && tts.voice &&
    (tts.apiKey || tts.provider === "custom")
  );
}

function sttResolvedConfig() {
  const stt = state.stt || {};
  const baseUrl = String(stt.baseUrl || "").replace(/\/+$/, "");
  const llmBaseUrl = String(state.llm?.baseUrl || "").replace(/\/+$/, "");
  const apiKey = stt.apiKey || (baseUrl && baseUrl === llmBaseUrl ? state.llm?.apiKey : "");
  return { ...stt, baseUrl, apiKey };
}

function sttReady() {
  const stt = sttResolvedConfig();
  return Boolean(
    stt.enabled && stt.baseUrl && stt.model &&
    (stt.apiKey || stt.provider === "custom")
  );
}

function voiceInputSupported() {
  return (sttReady() && recordingSupported()) || speechSupported();
}

function chatStatusLabel() {
  const voiceLabel = ttsReady() ? state.tts.model : "浏览器 TTS";
  const listenLabel = sttReady() ? state.stt.model : "浏览器识别";
  if (llmReady()) {
    const provider = providers[state.llm.provider]?.label || state.llm.provider;
    return {
      label: `${provider} 大模型已连接`,
      sub: `聊天 ${state.llm.model} · 发音 ${voiceLabel} · 识别 ${listenLabel}`,
      tone: "online"
    };
  }
  if (ttsReady() || sttReady()) {
    return {
      label: ttsReady() ? "TTS 大模型发音已连接" : "STT 大模型识别已连接",
      sub: `离线聊天 · 发音 ${voiceLabel} · 识别 ${listenLabel}`,
      tone: "online"
    };
  }
  return { label: "离线陪聊模式", sub: "无需密钥也能聊 · 可接入聊天、TTS 与 STT 大模型", tone: "local" };
}

function renderChatMessage(message, index) {
  const isUser = message.role === "user";
  if (isUser) {
    return `
      <div class="chat-message user-message">
        <div class="message-bubble"><p>${escapeHtml(message.en)}</p></div>
        <span class="user-avatar">${escapeHtml((state.profile.name || "我").slice(0, 1))}</span>
      </div>`;
  }
  return `
    <div class="chat-message milo-message">
      <span class="message-avatar"><img src="./public/images/mascot-avatar.webp" alt="" onerror="this.src='./public/images/hero-milo.webp'" /></span>
      <div class="message-body">
        <div class="message-meta"><strong>Milo</strong><span>${message.source === "llm" ? "AI 陪聊" : "英语伙伴"}</span></div>
        <div class="message-bubble">
          <p>${escapeHtml(message.en)}</p>
          ${message.zh ? `<p class="message-zh">${escapeHtml(message.zh)}</p>` : ""}
        </div>
        <div class="message-tools">
          <button class="speak-message-btn" data-action="speak-message" data-index="${index}" type="button">${icon("volume", 15)} 听 Milo 读</button>
          ${message.source === "llm" ? `<span class="ai-tag">${icon("sparkles", 13)} 大模型生成</span>` : ""}
          ${ttsReady() && !message.audio ? `<span class="ai-tag tts-tag">${icon("volume", 13)} TTS 发音</span>` : ""}
        </div>
        ${message.suggestions?.length ? `<div class="suggestion-row">${message.suggestions.map((suggestion) => `<button data-action="chat-suggestion" data-text="${escapeHtml(suggestion)}" type="button">${escapeHtml(suggestion)}</button>`).join("")}</div>` : ""}
      </div>
    </div>`;
}

function renderChat() {
  ensureChat();
  const status = chatStatusLabel();
  const chatTranscribing = ui.chatListening && ui.chatInterim.includes("识别");
  return `
    <div class="page chat-page">
      <div class="chat-layout">
        <aside class="chat-sidebar">
          <div class="chat-side-card mascot-card">
            <div class="mascot-orb ${ui.chatListening ? "is-listening" : ui.chatBusy || ui.ttsBusy ? "is-thinking" : ""}">
              <span class="orb-ring ring-one"></span>
              <span class="orb-ring ring-two"></span>
              <img src="./public/images/mascot-avatar.webp" alt="Milo，你的英语聊天伙伴" onerror="this.src='./public/images/hero-milo.webp'" />
            </div>
            <span class="eyebrow-chip">${icon("sparkles", 14)} YOUR ENGLISH BUDDY</span>
            <h1>嗨，我是 Milo！</h1>
            <p>别怕说错，也别担心单词不够。把想法告诉我，我们一起用英语聊一聊。</p>
            <div class="model-status ${status.tone}">
              <span class="status-dot"></span>
              <div><strong>${status.label}</strong><small>${status.sub}</small></div>
              <button data-action="open-settings" data-tab="ai" type="button" aria-label="设置大模型">${icon("settings", 16)}</button>
            </div>
          </div>
          <div class="chat-side-card">
            <div class="side-card-title"><strong>想聊点什么？</strong><small>点一下就能开始</small></div>
            <div class="topic-grid">
              ${quickTopics.map((topic) => `<button data-action="quick-chat" data-topic="${topic.id}" type="button"><span>${topic.emoji}</span><strong>${topic.label}</strong><small>${topic.zh === topic.label ? "Let's chat" : topic.label}</small></button>`).join("")}
            </div>
          </div>
          <div class="chat-safety">
            ${icon("shield", 17)}
            <p><strong>安全聊天小提醒</strong>不要告诉陌生人真实姓名、学校、电话或住址。遇到不舒服的话题，马上告诉爸爸妈妈或老师。</p>
          </div>
        </aside>

        <section class="chat-panel">
          <header class="chat-panel-head">
            <div class="chat-head-person">
              <span class="mini-avatar"><img src="./public/images/mascot-avatar.webp" alt="" onerror="this.src='./public/images/hero-milo.webp'" /></span>
              <div><strong>Milo</strong><span class="chat-live-status"><i></i>${ui.chatBusy ? "正在组织语言…" : ui.ttsBusy ? "正在用 TTS 大模型发音…" : ui.chatListening ? (chatTranscribing ? "正在用 STT 大模型识别…" : "正在听你说…") : "随时准备好和你聊天"}</span></div>
            </div>
            <div class="chat-head-actions">
              <button class="icon-button soft" data-action="play-chat-open" type="button" aria-label="播放 Milo 的招呼">${icon("volume", 18)}</button>
              <button class="icon-button soft" data-action="clear-chat" type="button" aria-label="清空聊天记录">${icon("trash", 18)}</button>
            </div>
          </header>
          <div class="chat-messages" id="chat-messages" aria-live="polite">
            <div class="chat-day-chip">${icon("sparkles", 13)} 今天也要勇敢开口呀</div>
            ${state.chatHistory.map(renderChatMessage).join("")}
            ${ui.chatBusy ? `
              <div class="chat-message milo-message typing-message">
                <span class="message-avatar"><img src="./public/images/mascot-avatar.webp" alt="" onerror="this.src='./public/images/hero-milo.webp'" /></span>
                <div class="message-body"><div class="message-meta"><strong>Milo</strong><span>正在想一想</span></div><div class="message-bubble typing-bubble"><i></i><i></i><i></i></div></div>
              </div>` : ""}
          </div>
          <div class="chat-listening-bar ${ui.chatListening ? "is-visible" : ""}">
            <span class="listening-wave"><i></i><i></i><i></i><i></i><i></i></span>
            <div><strong>${chatTranscribing ? "正在识别…" : "我在认真听…"}</strong><p data-chat-interim>${escapeHtml(ui.chatInterim || "请用英语或中文说出你的想法")}</p></div>
          </div>
          <form class="chat-composer" data-form="chat">
            <button class="composer-mic ${ui.chatListening ? "is-listening" : ""}" data-action="chat-mic" type="button" aria-label="${ui.chatListening ? "停止语音输入" : "开始语音输入"}">${icon("mic", 24)}</button>
            <label class="chat-input-wrap">
              <span class="sr-only">输入聊天内容</span>
              <input id="chat-input" name="message" type="text" maxlength="240" autocomplete="off" placeholder="用英语或中文说说你的想法…" value="${escapeHtml(ui.chatDraft || "")}" ${ui.chatBusy ? "disabled" : ""} />
            </label>
            <button class="composer-send" type="submit" aria-label="发送消息" ${ui.chatBusy ? "disabled" : ""}>${icon("send", 20)}</button>
          </form>
          <div class="composer-hint">
            <span>${icon("mic", 13)} ${sttReady() ? "点麦克风录音，STT 大模型会识别" : "点麦克风说英语，或直接输入文字"}</span>
            <span>${icon("shield", 13)} 不要输入真实个人信息</span>
          </div>
        </section>
      </div>
    </div>`;
}

function scrollChatToBottom() {
  requestAnimationFrame(() => {
    const list = document.getElementById("chat-messages");
    if (list) list.scrollTop = list.scrollHeight;
  });
}

/* ---------- My Planet ---------- */

function lastSevenDays() {
  const days = [];
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = todayKey(date);
    days.push({
      key,
      label: offset === 0 ? "今天" : `周${weekdays[date.getDay()]}`,
      stars: state.starHistory[key] || 0
    });
  }
  return days;
}

function renderMe() {
  const level = levelFromXp(state.stats.xp);
  const progress = levelProgress(state.stats.xp);
  const days = lastSevenDays();
  const maxStars = Math.max(4, ...days.map((day) => day.stars));
  const unlocked = new Set(state.badges);
  const todayStars = state.starHistory[todayKey()] || 0;
  return `
    <div class="page me-page">
      <section class="profile-hero">
        <div class="profile-art">
          <span class="profile-orbit orbit-a">★</span>
          <span class="profile-orbit orbit-b">✦</span>
          <img src="./public/images/mascot-avatar.webp" alt="Milo 和你的英语星球" onerror="this.src='./public/images/hero-milo.webp'" />
          <div class="profile-level">LV.${level}</div>
        </div>
        <div class="profile-copy">
          <span class="eyebrow-chip">${icon("globe", 15)} MY LITTLE ENGLISH PLANET</span>
          <h1>${escapeHtml(state.profile.name)} 的英语星球</h1>
          <p>每一颗星星、每一个新单词，都是你勇敢开口留下的足迹。继续发光吧！</p>
          <div class="level-row">
            <div class="level-info"><strong>成长等级 ${level}</strong><span>${progress} / 100 XP</span></div>
            <div class="level-bar"><i style="width:${progress}%"></i></div>
          </div>
          <div class="profile-actions">
            <button class="btn btn-primary btn-small" data-action="continue-learning" type="button">${icon("book", 17)} 继续学习</button>
            <button class="btn btn-soft btn-small" data-action="open-settings" type="button">${icon("settings", 17)} 家长中心</button>
            ${ui.installPrompt ? `<button class="btn btn-soft btn-small" data-action="install-app" type="button">${icon("download", 17)} 安装到桌面</button>` : ""}
          </div>
        </div>
      </section>

      <section class="stat-cards">
        <div class="stat-card stars"><span>${icon("star", 22)}</span><div><strong data-stat="stars">${state.stats.stars}</strong><small>累计星星</small></div></div>
        <div class="stat-card streak"><span>${icon("flame", 22)}</span><div><strong data-stat="streak">${state.stats.streak}</strong><small>连续学习天数</small></div></div>
        <div class="stat-card words"><span>${icon("book", 22)}</span><div><strong data-stat="words">${state.wordBook.length}</strong><small>收集的单词</small></div></div>
        <div class="stat-card speaks"><span>${icon("mic", 22)}</span><div><strong data-stat="speaks">${state.stats.totalSpeak}</strong><small>勇敢开口次数</small></div></div>
        <div class="stat-card dialogues"><span>${icon("game", 22)}</span><div><strong data-stat="dialogues">${state.stats.dialoguesCompleted.length}</strong><small>完成情景对话</small></div></div>
      </section>

      <div class="me-two-column">
        <section class="panel-card weekly-card">
          <div class="panel-heading"><div><span class="section-kicker">STAR TRAIL</span><h2>这一周的星星足迹</h2></div><span class="soft-pill">${icon("sparkles", 14)} 今天 +${todayStars} 星</span></div>
          <div class="weekly-chart">
            ${days.map((day) => {
              const height = day.stars ? Math.max(12, Math.round((day.stars / maxStars) * 100)) : 5;
              return `<div class="day-column ${day.key === todayKey() ? "is-today" : ""}"><span class="day-value">${day.stars || ""}</span><div class="bar-track"><i style="height:${height}%"></i></div><small>${day.label}</small></div>`;
            }).join("")}
          </div>
          <p class="weekly-note">${state.stats.streak >= 3 ? "连续学习已经形成小习惯啦，今天也来点亮一颗星吧！" : "每天来听一听、说一说，星星小树就会越长越高。"}</p>
        </section>

        <section class="panel-card badge-card">
          <div class="panel-heading"><div><span class="section-kicker">MY STICKER BOOK</span><h2>我的徽章收藏册</h2></div><span class="soft-pill">${unlocked.size} / ${badges.length} 枚</span></div>
          <div class="badge-grid">
            ${badges.map((badge) => `
              <div class="badge-item ${unlocked.has(badge.id) ? "is-unlocked" : "is-locked"} color-${badge.color}">
                <span class="badge-emoji">${unlocked.has(badge.id) ? badge.emoji : "🔒"}</span>
                <strong>${badge.title}</strong>
                <small>${badge.desc}</small>
              </div>`).join("")}
          </div>
        </section>
      </div>

      <section class="panel-card wordbook-card">
        <div class="panel-heading">
          <div><span class="section-kicker">WORD TREASURE</span><h2>我的单词百宝箱</h2></div>
          <span class="soft-pill">${state.wordBook.length} 个单词</span>
        </div>
        ${state.wordBook.length ? `
          <div class="wordbook-grid">
            ${state.wordBook.map((item) => `
              <button class="wordbook-chip" data-action="speak-word" data-word="${escapeHtml(item.word)}" type="button">
                <span>${item.emoji || "⭐"}</span>
                <div><strong>${escapeHtml(item.word)}</strong><small>${escapeHtml(item.zh || "")} · ${escapeHtml(item.ipa || "")}</small></div>
                ${icon("volume", 15)}
              </button>`).join("")}
          </div>` : `
          <div class="empty-state">
            <span>🧺</span>
            <div><strong>百宝箱还是空的</strong><p>进入任意主题，单词会自动跳进你的百宝箱。</p></div>
            <button class="btn btn-primary btn-small" data-action="navigate" data-route="learn" type="button">去收集单词 ${icon("arrowRight", 16)}</button>
          </div>`}
      </section>

      <section class="parent-note-card">
        <div class="parent-note-icon">${icon("shield", 25)}</div>
        <div>
          <span class="section-kicker">FOR PARENTS</span>
          <h2>给家长的小小说明</h2>
          <p>学习进度、星星和聊天记录默认只保存在这台设备的浏览器里。麦克风语音由浏览器识别；只有开启大模型陪聊后，聊天文字才会发送到你配置的服务商。可在家长中心调整每日目标、语音速度和隐私设置。</p>
        </div>
        <button class="btn btn-soft btn-small" data-action="open-settings" data-tab="privacy" type="button">打开家长中心 ${icon("arrowRight", 16)}</button>
      </section>
    </div>`;
}

/* ---------- Modals ---------- */

function openOnboarding() {
  if (state.profile.onboarded) return;
  ui.onboardingShown = true;
  const interests = [
    { id: "animals", label: "可爱动物", emoji: "🐼" },
    { id: "space", label: "太空冒险", emoji: "🚀" },
    { id: "dinosaurs", label: "恐龙世界", emoji: "🦕" },
    { id: "food", label: "美味食物", emoji: "🍉" },
    { id: "sports", label: "运动游戏", emoji: "⚽" },
    { id: "story", label: "故事阅读", emoji: "📚" }
  ];
  openModal(`
    <div class="onboarding-modal">
      <div class="onboarding-art">
        <img src="./public/images/hero-milo.webp" alt="Milo 在魔法树屋前欢迎你" />
        <div class="onboarding-art-overlay"></div>
        <div class="onboarding-quote">
          <span>${icon("sparkles", 18)}</span>
          <p>“说错了也没关系，<br />勇敢开口就是最棒的开始！”</p>
          <small>— Milo</small>
        </div>
      </div>
      <form class="onboarding-form" data-form="onboarding">
        <span class="eyebrow-chip">${icon("wave", 15)} WELCOME TO MILO'S ENGLISH PLANET</span>
        <h1>你好呀，<br />欢迎来到<span>米洛英语星球！</span></h1>
        <p>我是小狐狸 Milo。告诉我你的小名，再选一个最感兴趣的话题，我们就可以出发啦。</p>
        <label class="field-label" for="child-name">怎么称呼你？</label>
        <div class="input-with-icon">
          ${icon("smile", 19)}
          <input id="child-name" name="childName" type="text" maxlength="12" placeholder="输入你的小名，比如：乐乐" autocomplete="off" autofocus />
        </div>
        <fieldset class="interest-fieldset">
          <legend>你最想先聊什么？</legend>
          <div class="interest-grid">
            ${interests.map((item, index) => `
              <label class="interest-option">
                <input type="radio" name="interest" value="${item.id}" ${index === 0 ? "checked" : ""} />
                <span>${item.emoji}</span><strong>${item.label}</strong>
              </label>`).join("")}
          </div>
        </fieldset>
        <button class="btn btn-primary btn-large btn-full" type="submit">${icon("sparkles", 20)} 点亮我的英语星球</button>
        <button class="onboarding-skip" data-action="skip-onboarding" type="button">先随便看看，稍后再设置</button>
        <p class="onboarding-note">${icon("shield", 14)} 无需注册账号，学习进度只保存在你的设备里。</p>
      </form>
    </div>`,
    { className: "onboarding-shell", label: "欢迎来到 Milo 英语星球", dismissible: false }
  );
}

function finishOnboarding(form, skipped = false) {
  const formData = form ? new FormData(form) : null;
  const rawName = String(formData?.get("childName") || "").trim();
  const name = skipped ? "小探险家" : rawName.slice(0, 12) || "小探险家";
  const interest = skipped ? "animals" : String(formData?.get("interest") || "animals");
  state.profile.name = name;
  state.profile.interest = interest;
  state.profile.onboarded = true;
  addStars(state, 1, "onboarding");
  saveState(state);
  closeModal();
  renderApp();
  if (!skipped) {
    playSfx("success", state.settings.sound);
    launchConfetti(state.settings.reducedMotion);
    window.setTimeout(() => playAsset("welcome.mp3", { label: "Milo 的欢迎词" }), 180);
  }
}

function openRewardModal(dialogue, badgeId) {
  const badge = badges.find((item) => item.id === badgeId) || { emoji: "🌟", title: dialogue.badge, desc: "完成一次精彩的口语挑战" };
  openModal(`
    <div class="reward-modal">
      <button class="modal-close" data-action="close-modal" type="button" aria-label="关闭">${icon("x", 20)}</button>
      <div class="reward-rays" aria-hidden="true"></div>
      <div class="reward-art">
        <img src="./public/images/mascot-avatar.webp" alt="Milo 为你欢呼" onerror="this.src='./public/images/hero-milo.webp'" />
        <span class="reward-badge-float">${badge.emoji}</span>
      </div>
      <span class="eyebrow-chip">${icon("sparkles", 15)} AMAZING WORK</span>
      <h1>太棒了，<span>${escapeHtml(state.profile.name)}！</span></h1>
      <p>你完成了「${escapeHtml(dialogue.title)}」的全部 4 轮对话，获得了新徽章和 <strong>+${Math.round(dialogue.xp / 5)} 颗星</strong>！</p>
      <div class="reward-badge-card">
        <span>${badge.emoji}</span>
        <div><small>解锁新徽章</small><strong>${badge.title}</strong><p>${badge.desc}</p></div>
      </div>
      <div class="reward-actions">
        <button class="btn btn-primary" data-action="replay-dialogue" data-id="${dialogue.id}" type="button">${icon("rotate", 18)} 再演一次</button>
        <button class="btn btn-soft" data-action="reward-to-chat" type="button">${icon("message", 18)} 去和 Milo 聊聊</button>
      </div>
    </div>`,
    { className: "reward-shell", label: "挑战完成奖励" }
  );
}

function openConfirm({ title, text, confirmLabel = "确定", action, tone = "danger" }) {
  openModal(`
    <div class="confirm-modal">
      <span class="confirm-icon tone-${tone}">${icon(tone === "danger" ? "trash" : "info", 24)}</span>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(text)}</p>
      <div class="confirm-actions">
        <button class="btn btn-soft" data-action="close-modal" type="button">先不要</button>
        <button class="btn ${tone === "danger" ? "btn-danger" : "btn-primary"}" data-action="${action}" type="button">${escapeHtml(confirmLabel)}</button>
      </div>
    </div>`,
    { className: "confirm-shell", label: title }
  );
}

function openSettings(tab = "learning") {
  ui.settingsTab = tab;
  renderSettingsModal();
}

function renderSettingsModal() {
  const tab = ui.settingsTab;
  const tabs = [
    { id: "learning", label: "学习设置", icon: "sliders" },
    { id: "ai", label: "AI 大模型", icon: "bot" },
    { id: "privacy", label: "家长与隐私", icon: "shield" }
  ];
  let content = "";
  if (tab === "learning") {
    const interestOptions = [
      ["animals", "🐼 可爱动物"], ["space", "🚀 太空冒险"], ["dinosaurs", "🦕 恐龙世界"],
      ["food", "🍉 美味食物"], ["sports", "⚽ 运动游戏"], ["story", "📚 故事阅读"]
    ];
    content = `
      <form class="settings-form" data-form="settings-learning">
        <div class="settings-section-title"><span>${icon("user", 19)}</span><div><h3>孩子的小档案</h3><p>让 Milo 用更亲切的方式称呼孩子，并优先推荐感兴趣的话题。</p></div></div>
        <div class="form-grid two">
          <label class="form-field"><span>小名 / 昵称</span><input name="childName" type="text" maxlength="12" value="${escapeHtml(state.profile.name)}" autocomplete="off" /></label>
          <label class="form-field"><span>最感兴趣的话题</span><select name="interest">${interestOptions.map(([value, label]) => `<option value="${value}" ${state.profile.interest === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
        </div>
        <div class="settings-section-title"><span>${icon("volume", 19)}</span><div><h3>声音与节奏</h3><p>调整 Milo 的朗读速度和课堂音效。</p></div></div>
        <div class="form-grid two">
          <label class="form-field"><span>每日学习目标</span><select name="dailyGoal">${[10, 15, 20].map((value) => `<option value="${value}" ${Number(state.settings.dailyGoal) === value ? "selected" : ""}>${value} 分钟</option>`).join("")}</select></label>
          <label class="form-field range-field"><span>示范朗读速度 <output id="rate-output">${Number(state.settings.rate).toFixed(2)}×</output></span><input id="voice-rate" name="rate" type="range" min="0.72" max="1.05" step="0.02" value="${state.settings.rate}" /><small>慢一点 0.72× <i></i> 正常 1.05×</small></label>
        </div>
        <div class="toggle-list">
          <label class="toggle-row"><div><strong>课堂音效与自动朗读</strong><small>按钮反馈音、奖励音效，以及聊天回复自动朗读</small></div><input name="sound" type="checkbox" ${state.settings.sound ? "checked" : ""} /><span class="toggle-ui"></span></label>
          <label class="toggle-row"><div><strong>减少动画</strong><small>关闭彩纸和大幅度动画，适合容易分心或对动效敏感的孩子</small></div><input name="reducedMotion" type="checkbox" ${state.settings.reducedMotion ? "checked" : ""} /><span class="toggle-ui"></span></label>
        </div>
        <div class="settings-footer">
          <button class="btn btn-ghost-danger btn-small" data-action="reset-progress" type="button">${icon("trash", 16)} 重置学习进度</button>
          <button class="btn btn-primary" type="submit">${icon("check", 18)} 保存设置</button>
        </div>
      </form>`;
  } else if (tab === "ai") {
    const llm = state.llm;
    const tts = state.tts || ttsProviders.openai;
    const stt = state.stt || sttProviders.openai;
    content = `
      <form class="settings-form" data-form="settings-ai">
        <div class="ai-info-banner">
          <span>${icon("bot", 24)}</span>
          <div><strong>让 Milo 的大脑和声音都接入大模型</strong><p>聊天模型负责自然对话、温柔纠错和继续追问；TTS 大模型负责把自由聊天的回复变成自然、清晰、有感情的声音。</p></div>
        </div>
        <div class="settings-section-title"><span>${icon("message", 19)}</span><div><h3>AI 聊天大脑</h3><p>自由聊天默认使用离线陪聊引擎，也可以接入任意 OpenAI 兼容对话模型。</p></div></div>
        <label class="toggle-row ai-toggle"><div><strong>启用大模型自由聊天</strong><small>关闭时使用内置离线陪聊引擎，同样可以聊 20+ 个常见话题</small></div><input name="enabled" type="checkbox" ${llm.enabled ? "checked" : ""} /><span class="toggle-ui"></span></label>
        <div class="form-grid two">
          <label class="form-field"><span>服务商</span><select name="provider">${Object.entries(providers).map(([id, item]) => `<option value="${id}" ${llm.provider === id ? "selected" : ""}>${item.label}</option>`).join("")}</select></label>
          <label class="form-field"><span>模型名称</span><input name="model" type="text" value="${escapeHtml(llm.model)}" placeholder="例如 gpt-4o-mini" autocomplete="off" /></label>
        </div>
        <label class="form-field"><span>API 接口地址（OpenAI 兼容）</span><input name="baseUrl" type="url" value="${escapeHtml(llm.baseUrl)}" placeholder="https://api.openai.com/v1" autocomplete="off" /></label>
        <label class="form-field"><span>API Key <small>仅保存在本机浏览器</small></span>
          <div class="secret-input"><input id="llm-api-key" name="apiKey" type="password" value="${escapeHtml(llm.apiKey)}" placeholder="sk-…" autocomplete="off" /><button data-action="toggle-key" type="button" aria-label="显示或隐藏 API Key">${icon("eye", 18)}</button></div>
        </label>
        <div class="ai-notes">
          <p>${icon("lock", 15)} 密钥只存在当前浏览器 localStorage 中，不会写入代码仓库，也不会发送给 Milo 之外的任何服务。</p>
          <p>${icon("wifi", 15)} 浏览器会直接请求所填接口。若遇到跨域（CORS）限制，请改用允许浏览器调用的兼容代理地址。</p>
          <p>${icon("shield", 15)} 系统提示词会要求模型使用二年级能听懂的短句、温柔纠错，并拒绝隐私和不适龄话题。</p>
        </div>
        <div id="llm-test-result" class="test-result" aria-live="polite"></div>

        <div class="settings-divider"></div>
        <div class="settings-section-title"><span>${icon("volume", 19)}</span><div><h3>AI 语音发音（TTS 大模型）</h3><p>为自由聊天、逐词示范、句型示范等动态语音合成自然发音；固定课程和情景台词仍使用已内置的高质量配音。</p></div></div>
        <label class="toggle-row ai-toggle tts-toggle"><div><strong>使用 TTS 大模型朗读动态语音</strong><small>开启后调用 OpenAI 兼容 <code>/audio/speech</code> 接口；关闭或失败时回退浏览器朗读</small></div><input name="ttsEnabled" type="checkbox" ${tts.enabled ? "checked" : ""} /><span class="toggle-ui"></span></label>
        <div class="form-grid two">
          <label class="form-field"><span>TTS 服务商</span><select name="ttsProvider">${Object.entries(ttsProviders).map(([id, item]) => `<option value="${id}" ${tts.provider === id ? "selected" : ""}>${item.label}</option>`).join("")}</select></label>
          <label class="form-field"><span>TTS 模型</span><input name="ttsModel" type="text" value="${escapeHtml(tts.model)}" placeholder="例如 gpt-4o-mini-tts" autocomplete="off" /></label>
        </div>
        <div class="form-grid two">
          <label class="form-field"><span>TTS 音色</span><input name="ttsVoice" type="text" list="tts-voice-options" value="${escapeHtml(tts.voice)}" placeholder="例如 coral" autocomplete="off" /><datalist id="tts-voice-options">${ttsVoices.map((voice) => `<option value="${voice}"></option>`).join("")}</datalist></label>
          <label class="form-field"><span>TTS 接口地址（OpenAI 兼容）</span><input name="ttsBaseUrl" type="url" value="${escapeHtml(tts.baseUrl)}" placeholder="https://api.openai.com/v1" autocomplete="off" /></label>
        </div>
        <label class="form-field"><span>TTS API Key <small>留空时，同接口会自动复用聊天模型 Key</small></span>
          <div class="secret-input"><input id="tts-api-key" name="ttsApiKey" type="password" value="${escapeHtml(tts.apiKey || "")}" placeholder="可留空或填写独立密钥" autocomplete="off" /><button data-action="toggle-key" type="button" aria-label="显示或隐藏 TTS API Key">${icon("eye", 18)}</button></div>
        </label>
        <div class="ai-notes">
          <p>${icon("sparkles", 15)} 默认使用适合孩子的英语老师语气：发音清楚、节奏舒展、自然亲切；支持 <code>gpt-4o-mini-tts</code>、<code>tts-1</code> 等 OpenAI 兼容语音模型。</p>
          <p>${icon("shield", 15)} 启用后，Milo 的自由聊天回复文本会发送到所填 TTS 接口用于合成语音；音频仅在内存中播放，不写入聊天记录。</p>
        </div>
        <div id="tts-test-result" class="test-result" aria-live="polite"></div>
        <div class="tts-test-row">
          <button class="btn btn-soft btn-small" data-action="test-tts" type="button">${icon("volume", 17)} 合成并试听一句</button>
          <span>试听文本：Hi! I'm Milo. Let's speak English together!</span>
        </div>

        <div class="settings-divider"></div>
        <div class="settings-section-title"><span>${icon("mic", 19)}</span><div><h3>AI 语音识别（STT 大模型）</h3><p>全站跟读练习、情景对话和自由聊天的麦克风输入都会优先录制并发送到 STT 模型识别。</p></div></div>
        <label class="toggle-row ai-toggle stt-toggle"><div><strong>使用 STT 大模型识别孩子的语音</strong><small>开启后调用 OpenAI 兼容 <code>/audio/transcriptions</code> 接口；未开启时回退浏览器语音识别</small></div><input name="sttEnabled" type="checkbox" ${stt.enabled ? "checked" : ""} /><span class="toggle-ui"></span></label>
        <div class="form-grid two">
          <label class="form-field"><span>STT 服务商</span><select name="sttProvider">${Object.entries(sttProviders).map(([id, item]) => `<option value="${id}" ${stt.provider === id ? "selected" : ""}>${item.label}</option>`).join("")}</select></label>
          <label class="form-field"><span>STT 模型</span><input name="sttModel" type="text" value="${escapeHtml(stt.model)}" placeholder="例如 gpt-4o-mini-transcribe" autocomplete="off" /></label>
        </div>
        <div class="form-grid two">
          <label class="form-field"><span>识别语言</span><select name="sttLanguage">${sttLanguages.map((item) => `<option value="${item.value}" ${stt.language === item.value ? "selected" : ""}>${item.label}</option>`).join("")}</select></label>
          <label class="form-field"><span>STT 接口地址（OpenAI 兼容）</span><input name="sttBaseUrl" type="url" value="${escapeHtml(stt.baseUrl)}" placeholder="https://api.openai.com/v1" autocomplete="off" /></label>
        </div>
        <label class="form-field"><span>STT API Key <small>留空时，同接口会自动复用聊天模型 Key</small></span>
          <div class="secret-input"><input id="stt-api-key" name="sttApiKey" type="password" value="${escapeHtml(stt.apiKey || "")}" placeholder="可留空或填写独立密钥" autocomplete="off" /><button data-action="toggle-key" type="button" aria-label="显示或隐藏 STT API Key">${icon("eye", 18)}</button></div>
        </label>
        <div class="ai-notes">
          <p>${icon("sparkles", 15)} 支持 <code>gpt-4o-mini-transcribe</code>、<code>whisper-1</code> 以及 LiteLLM 等兼容代理的转写模型；英语学习建议使用英语（en）。</p>
          <p>${icon("shield", 15)} 启用后，孩子点击麦克风说出的录音会发送到所填 STT 接口；录音仅在内存中用于本次识别，不写入聊天记录。</p>
        </div>
        <div id="stt-test-result" class="test-result" aria-live="polite"></div>
        <div class="tts-test-row stt-test-row">
          <button class="btn btn-soft btn-small" data-action="test-stt" type="button">${icon("mic", 17)} 录制并测试识别</button>
          <span>点击后说一句：Hello! I'm learning English. 再点一次结束并识别。</span>
        </div>

        <div class="settings-footer">
          <button class="btn btn-soft" data-action="test-llm" type="button">${icon("zap", 17)} 测试聊天连接</button>
          <button class="btn btn-primary" type="submit">${icon("check", 18)} 保存并启用</button>
        </div>
      </form>`;
  } else {
    content = `
      <div class="settings-form privacy-form">
        <div class="privacy-hero">
          <span>${icon("shield", 28)}</span>
          <div><h3>把学习留在孩子的设备里</h3><p>Milo 英语星球不需要注册账号，也不收集孩子的姓名、电话、学校等个人信息。</p></div>
        </div>
        <div class="privacy-grid">
          <div><span>${icon("cloud", 20)}</span><strong>学习进度</strong><p>星星、徽章、单词本、学习记录和聊天历史都保存在当前浏览器的 localStorage。</p></div>
          <div><span>${icon("mic", 20)}</span><strong>语音识别与 STT</strong><p>未开启 STT 时由浏览器 Web Speech 识别；启用 STT 后，麦克风录音会发送到所填 STT 服务商转写，不写入聊天记录。</p></div>
          <div><span>${icon("bot", 20)}</span><strong>大模型聊天、TTS 与 STT</strong><p>只有主动开启后，聊天文字才会发送到对话模型、回复文本才会发送到 TTS；启用 STT 时录音才会发送到识别服务。</p></div>
          <div><span>${icon("heart", 20)}</span><strong>使用建议</strong><p>建议家长陪伴二年级孩子使用，每次 10–15 分钟；如遇网络或识别问题，可点击回应按钮继续学习。</p></div>
        </div>
        <div class="privacy-actions">
          <button class="btn btn-soft" data-action="export-progress" type="button">${icon("download", 18)} 导出学习记录</button>
          <button class="btn btn-soft" data-action="install-app" type="button">${icon("download", 18)} 添加到桌面</button>
          <button class="btn btn-soft" data-action="open-settings" data-tab="ai" type="button">${icon("bot", 18)} 配置大模型</button>
        </div>
        <div class="parent-tip-box">
          <strong>${icon("info", 17)} 一个真实的语音小提示</strong>
          <p>推荐使用最新版 Chrome、Edge 或 Safari。全站语音输入可使用 STT 大模型识别，动态朗读可使用 TTS 大模型；固定课程仍使用预制音频。STT/TTS 失败时会自动回退浏览器能力，没有麦克风时也可以使用回应按钮和“大声读过啦”继续学习。</p>
        </div>
        <div class="settings-footer single">
          <button class="btn btn-ghost-danger" data-action="reset-progress" type="button">${icon("trash", 17)} 重置全部学习进度</button>
        </div>
      </div>`;
  }
  openModal(`
    <div class="settings-modal">
      <div class="settings-head">
        <div><span class="section-kicker">PARENT & SETTINGS</span><h2>家长中心</h2></div>
        <button class="modal-close static" data-action="close-modal" type="button" aria-label="关闭设置">${icon("x", 20)}</button>
      </div>
      <div class="settings-tabs" role="tablist">
        ${tabs.map((item) => `<button class="${tab === item.id ? "is-active" : ""}" data-action="settings-tab" data-tab="${item.id}" role="tab" aria-selected="${tab === item.id}" type="button">${icon(item.icon, 17)} ${item.label}</button>`).join("")}
      </div>
      <div class="settings-body">${content}</div>
    </div>`,
    { className: "settings-shell", label: "家长中心与设置" }
  );
}

/* ---------- Learning actions ---------- */

function handleCompletedMissions(completed) {
  if (!completed.length) return;
  playSfx("star", state.settings.sound);
  launchConfetti(state.settings.reducedMotion);
  if (completed.length > 1) {
    showToast(`今日任务全部完成！${completed.length} 份额外奖励已到账`, "success");
  } else {
    showToast(`今日任务「${completed[0].title}」完成，+2 颗星！`, "success");
  }
  syncStatsUI();
  if (document.querySelector(".mission-list")) {
    requestAnimationFrame(() => renderApp());
  }
}

function markListenStarted() {
  const completed = recordDaily(state, "listen", 1);
  handleCompletedMissions(completed);
}

function playAsset(file, options = {}) {
  cancelTTS();
  playSfx("tap", state.settings.sound);
  return playAudio(file, {
    ...options,
    onStart: () => {
      markListenStarted();
      options.onStart?.();
    }
  }).then((success) => {
    if (!success) showToast("音频暂时没有加载出来，请稍后再试一次。", "warn");
    options.onEnd?.();
    return success;
  });
}

async function speakSample(text, options = {}) {
  cancelTTS();
  playSfx("tap", state.settings.sound);
  const lang = options.lang || "en-US";
  const rate = options.rate || Number(state.settings.rate) || 0.88;
  if (ttsReady() && String(lang).toLowerCase().startsWith("en")) {
    const played = await playTTSModel(text, { manual: true, rate, onStart: markListenStarted });
    if (played) return true;
  }
  return speakText(text, {
    lang,
    rate,
    onStart: () => markListenStarted(),
    onError: () => showToast("当前浏览器暂时无法朗读，请检查系统语音设置。", "warn")
  });
}

function markPracticeSuccess(key, target, zh, groups, heard, usedVoice = true) {
  const alreadyRewarded = ui.practice.key === key && ui.practice.status === "success";
  ui.practice = {
    key,
    status: "success",
    heard,
    score: 100,
    message: usedVoice
      ? `我听到了：“${heard}”。发音清楚，声音也很自信！`
      : "你已经大声读过啦！相信自己的声音，下一次继续闪闪发光。"
  };
  if (alreadyRewarded) return;
  addStars(state, 2, "practice");
  state.stats.totalSpeak += 1;
  const completed = recordDaily(state, "speak", 1);
  const newBadge = awardBadge(state, "brave-voice");
  let phonicsBadge = false;
  if (key.startsWith("phonics:")) {
    state.stats.phonicsCount += 1;
    if (state.stats.phonicsCount >= 3) phonicsBadge = awardBadge(state, "phonics-star");
  }
  saveState(state);
  syncStatsUI();
  playSfx("success", state.settings.sound);
  if (newBadge || phonicsBadge) launchConfetti(state.settings.reducedMotion);
  handleCompletedMissions(completed);
  if (newBadge) window.setTimeout(() => showToast("解锁新徽章：勇敢小声音 🎙️", "success"), 500);
  if (phonicsBadge) window.setTimeout(() => showToast("解锁新徽章：拼读小魔法师 ✨", "success"), 950);
}

function startPracticeFromButton(button) {
  cancelTTS();
  const { key, target, zh } = button.dataset;
  let groups = [];
  try { groups = JSON.parse(button.dataset.groups || "[]"); } catch { groups = []; }
  if (ui.practice.status === "listening" && ui.practice.key === key) {
    if (ui.practice.heard.includes("识别")) {
      cancelVoiceInput();
      ui.practice = { key, status: "try", heard: "", score: 0, message: "已取消识别，可以再点麦克风重新说一次。" };
      renderApp();
      return;
    }
    finishVoiceInput();
    if (sttReady() && recordingSupported()) ui.practice.heard = "正在用 STT 大模型识别…";
    renderApp();
    return;
  }
  if (ui.practice.status === "listening") cancelVoiceInput();
  if (!voiceInputSupported()) {
    const message = sttReady()
      ? "当前浏览器不支持麦克风录音，请使用 Chrome / Edge / Safari，或点击“我大声读过啦”继续。"
      : "当前浏览器不支持语音识别，可以换用 Chrome / Edge，或点击“我大声读过啦”继续。";
    ui.practice = { key, status: "try", heard: "", score: 0, message };
    showToast(message, "warn");
    renderApp();
    return;
  }
  ui.practice = {
    key,
    status: "listening",
    heard: sttReady() && recordingSupported() ? "请说英语，说完再点一次麦克风结束。" : "",
    score: 0,
    message: ""
  };
  playSfx("listen", state.settings.sound);
  renderApp();
  startVoiceInput({
    onStart: () => {
      const live = document.querySelector("[data-practice-live]");
      if (live) live.textContent = sttReady() && recordingSupported() ? "请说英语，说完再点一次麦克风结束。" : "请用自然的声音说英语…";
    },
    onInterim: (text) => {
      if (text === "正在识别…") {
        ui.practice.heard = "正在用 STT 大模型识别…";
        const live = document.querySelector("[data-practice-live]");
        if (live) live.textContent = ui.practice.heard;
        return;
      }
      ui.practice.heard = text;
      const live = document.querySelector("[data-practice-live]");
      if (live) live.textContent = `我听到：${text}…`;
    },
    onResult: (transcript) => {
      const matched = matchesGroups(transcript, groups) || similarityScore(transcript, target) >= 72;
      if (matched) {
        markPracticeSuccess(key, target, zh, groups, transcript, true);
      } else {
        ui.practice = {
          key,
          status: "try",
          heard: transcript,
          score: similarityScore(transcript, target),
          message: `我听到的是：“${transcript}”。可以点小喇叭再听一遍，慢一点、清楚一点再说一次。`
        };
        playSfx("error", state.settings.sound);
      }
      renderApp();
    },
    onError: (event) => {
      const code = event?.error || "unknown";
      const message = code === "not-allowed" || code === "service-not-allowed"
        ? "麦克风权限没有打开。请在浏览器地址栏允许麦克风，或使用回应按钮继续。"
        : code === "no-speech"
          ? "我没有听清，再靠近麦克风大声试一次吧。"
          : code === "no-microphone"
            ? event.message || "没有检测到麦克风，请检查设备连接。"
            : code === "mic-busy"
              ? event.message || "麦克风正被其他应用占用，请关闭占用后重试。"
              : code === "stt-error"
                ? event.message || "STT 大模型暂时不可用，请检查设置，或点“我大声读过啦”继续。"
          : code === "unsupported"
            ? event.message || "当前浏览器不支持语音输入，请使用 Chrome / Edge，或点“我大声读过啦”。"
            : "语音识别暂时走神了，再试一次，或者点“我大声读过啦”。";
      ui.practice = { key, status: "try", heard: "", score: 0, message };
      showToast(message, "warn");
      renderApp();
    },
    onEnd: () => {
      if (ui.practice.status === "listening") {
        ui.practice = { key, status: "try", heard: "", score: 0, message: "我没有听清，再试一次吧。" };
        renderApp();
      }
    }
  });
}

function markUnitTab(unitId, tab, options = {}) {
  state.stats.unitProgress ||= {};
  state.stats.unitProgress[unitId] ||= {};
  if (state.stats.unitProgress[unitId][tab]) return;
  state.stats.unitProgress[unitId][tab] = true;
  saveState(state);
  const count = unitProgress(unitId);
  if (count >= 3 && !state.stats.unitsCompleted.includes(unitId)) {
    state.stats.unitsCompleted.push(unitId);
    addStars(state, 5, `unit:${unitId}`);
    const newBadge = awardBadge(state, "unit-master");
    const unit = units.find((item) => item.id === unitId);
    if (!options.silent) {
      playSfx("success", state.settings.sound);
      launchConfetti(state.settings.reducedMotion);
      showToast(`完成主题「${unit?.titleZh || ""}」！额外获得 5 颗星`, "success");
      if (newBadge) window.setTimeout(() => showToast("解锁新徽章：主题学习家 🌟", "success"), 650);
    }
  }
  syncStatsUI();
}

function openNextUnit() {
  const next = units.find((unit) => !state.stats.unitsCompleted?.includes(unit.id)) || units[0];
  navigate(`learn/${next.id}`);
}

function triggerBlendAnimation() {
  const row = document.querySelector("[data-phonics-row]");
  if (!row) return;
  row.classList.remove("is-animating");
  void row.offsetWidth;
  row.classList.add("is-animating");
}

/* ---------- Dialogue actions ---------- */

function autoPlayDialogueTurn() {
  cancelTTS();
  const dialogue = currentDialogue();
  if (!dialogue || !ui.dialogue || ui.dialogue.completed) return;
  const turn = dialogue.turns[ui.dialogue.index];
  if (!turn) return;
  window.setTimeout(() => {
    playAudio(turn.audio, { onStart: markListenStarted });
  }, 140);
}

function dialogueCorrect(dialogue, transcript, usedVoice = true) {
  const ds = ui.dialogue;
  const turn = dialogue.turns[ds.index];
  if (ds.feedback?.tone === "success") return;
  const successTitles = ["说得真清楚！", "太棒了，我听懂啦！", "你的声音真自信！", "这一句闪闪发光！"];
  ds.feedback = {
    tone: "success",
    title: successTitles[ds.index % successTitles.length],
    text: usedVoice
      ? `我听到了：“${transcript}”。这句话自然又清楚，继续保持！`
      : "你选对啦！下一次试试点麦克风，把这句话亲口说出来。",
    sample: turn.sample
  };
  ds.history.push({ turn: ds.index, text: transcript, usedVoice });
  let newBadge = false;
  if (usedVoice) {
    addStars(state, 3, "dialogue-turn");
    state.stats.totalSpeak += 1;
    const completed = recordDaily(state, "speak", 1);
    newBadge = awardBadge(state, "brave-voice");
    handleCompletedMissions(completed);
  } else {
    addStars(state, 2, "dialogue-choice");
  }
  if (dialogue.id === "greeting" && ds.index === 0) newBadge = awardBadge(state, "first-hello") || newBadge;
  saveState(state);
  syncStatsUI();
  playSfx("success", state.settings.sound);
  if (newBadge) launchConfetti(state.settings.reducedMotion);
  renderApp();
  if (newBadge) window.setTimeout(() => showToast("解锁新徽章：勇敢打招呼 👋", "success"), 500);
}

function dialogueWrong(hint, transcript = "") {
  ui.dialogue.feedback = {
    tone: "try",
    title: "差一点点，Milo 来帮你！",
    text: transcript ? `我听到的是：“${transcript}”。${hint}` : hint,
    sample: currentDialogue().turns[ui.dialogue.index].sample
  };
  ui.dialogue.attempts += 1;
  playSfx("error", state.settings.sound);
  renderApp();
}

function startDialogueListening() {
  cancelTTS();
  const dialogue = currentDialogue();
  const ds = ui.dialogue;
  if (!dialogue || !ds) return;
  if (ds.listening) {
    if (ds.interim.includes("识别")) {
      cancelVoiceInput();
      ds.listening = false;
      ds.interim = "";
      ds.feedback = null;
      renderApp();
      return;
    }
    finishVoiceInput();
    if (sttReady() && recordingSupported()) ds.interim = "正在用 STT 大模型识别…";
    renderApp();
    return;
  }
  if (!voiceInputSupported()) {
    showToast(sttReady() ? "当前浏览器不支持麦克风录音，可以点下面的回应按钮继续。" : "当前浏览器不支持语音识别，可以点下面的回应按钮继续。", "warn");
    return;
  }
  ds.listening = true;
  ds.interim = sttReady() && recordingSupported() ? "请说英语，说完再点一次麦克风结束。" : "";
  ds.feedback = null;
  playSfx("listen", state.settings.sound);
  renderApp();
  startVoiceInput({
    onStart: () => {
      const live = document.querySelector("[data-live-transcript]");
      if (live) live.textContent = sttReady() && recordingSupported() ? "请说英语，说完再点一次麦克风结束。" : "请用自然的声音说英语…";
    },
    onInterim: (text) => {
      ds.interim = text === "正在识别…" ? "正在用 STT 大模型识别…" : text;
      const live = document.querySelector("[data-live-transcript]");
      if (live) live.textContent = text === "正在识别…" ? ds.interim : `我听到：${text}…`;
    },
    onResult: (transcript) => {
      ds.listening = false;
      ds.interim = "";
      const turn = dialogue.turns[ds.index];
      const matched = matchesGroups(transcript, turn.groups) || similarityScore(transcript, turn.sample) >= 72;
      if (matched) dialogueCorrect(dialogue, transcript, true);
      else dialogueWrong(turn.options.find((item) => item.correct)?.hint || "再听一遍示范，慢慢说清楚就好。", transcript);
    },
    onError: (event) => {
      ds.listening = false;
      ds.interim = "";
      const code = event?.error || "unknown";
      const message = code === "not-allowed" || code === "service-not-allowed"
        ? "麦克风权限还没有打开。请在浏览器地址栏允许麦克风，或直接点下面的回应按钮。"
        : code === "no-speech"
          ? "我没有听清，再靠近麦克风大声说一次吧。"
          : code === "no-microphone"
            ? event.message || "没有检测到麦克风，请检查设备连接。"
            : code === "mic-busy"
              ? event.message || "麦克风正被其他应用占用，请关闭占用后重试。"
              : code === "stt-error"
                ? event.message || "STT 大模型暂时不可用，请检查设置，或点下面的回应按钮继续。"
                : code === "unsupported"
                  ? event.message || "当前浏览器不支持语音输入，请点下面的回应按钮继续。"
                  : "语音识别暂时走神了，可以再试一次，或点下面的回应按钮。";
      dialogueWrong(message);
    },
    onEnd: () => {
      if (ds.listening) {
        ds.listening = false;
        ds.interim = "";
        renderApp();
      }
    }
  });
}

function advanceDialogue() {
  const dialogue = currentDialogue();
  const ds = ui.dialogue;
  if (!dialogue || !ds || ds.feedback?.tone !== "success") return;
  if (ds.index >= dialogue.turns.length - 1) {
    completeDialogue(dialogue);
    return;
  }
  ds.index += 1;
  ds.feedback = null;
  ds.listening = false;
  ds.interim = "";
  saveState(state);
  renderApp();
  autoPlayDialogueTurn();
}

function completeDialogue(dialogue) {
  const ds = ui.dialogue;
  if (!ds || ds.completed) return;
  ds.completed = true;
  ds.listening = false;
  ds.feedback = null;
  if (!state.stats.dialoguesCompleted.includes(dialogue.id)) {
    state.stats.dialoguesCompleted.push(dialogue.id);
    state.stats.totalDialogues += 1;
    addStars(state, Math.round(dialogue.xp / 5), "dialogue-complete");
  }
  const completed = recordDaily(state, "dialogue", 1);
  const badgeMap = { greeting: "first-hello", picnic: "picnic-pal", zoo: "zoo-explorer", party: "party-star" };
  const badgeId = badgeMap[dialogue.id] || "chatterbox";
  awardBadge(state, badgeId);
  saveState(state);
  syncStatsUI();
  handleCompletedMissions(completed);
  playSfx("success", state.settings.sound);
  launchConfetti(state.settings.reducedMotion);
  renderApp();
  window.scrollTo({ top: 0, behavior: "smooth" });
  playAsset("reward.mp3", { label: "奖励语音" });
  window.setTimeout(() => openRewardModal(dialogue, badgeId), 360);
}

function replayDialogue(id) {
  const dialogue = dialogues.find((item) => item.id === id);
  if (!dialogue) return;
  closeModal();
  ui.activeDialogueId = id;
  initDialogue(dialogue);
  navigate(`roleplay/${id}`, { preserveDialogue: true });
}

/* ---------- Chat actions ---------- */

const TTS_INSTRUCTIONS = "Speak like Milo, a warm and cheerful English teacher for a 7-year-old Chinese child. Use clear, natural, unhurried pronunciation with a gentle smile. Read only the provided English text.";
const ttsBlobCache = new Map();
let activeTTSAbort = null;

function cancelTTS() {
  if (activeTTSAbort) {
    activeTTSAbort.abort();
    activeTTSAbort = null;
  }
  ui.ttsBusy = false;
}

async function playTTSModel(text, options = {}) {
  const { manual = false, rate = Number(state.settings.rate) || 0.88, onStart = markListenStarted } = options;
  if (!ttsReady() || !text) return false;
  cancelTTS();
  const tts = ttsResolvedConfig();
  const controller = new AbortController();
  activeTTSAbort = controller;
  const timeout = window.setTimeout(() => controller.abort(), 32000);
  const cacheKey = `${tts.baseUrl}|${tts.model}|${tts.voice}|${text}`;
  ui.ttsBusy = true;
  if (ui.view === "chat") renderApp();
  try {
    let blob = ttsBlobCache.get(cacheKey);
    if (!blob) {
      blob = await synthesizeSpeech({
        baseUrl: tts.baseUrl,
        apiKey: tts.apiKey,
        model: tts.model,
        voice: tts.voice,
        input: text,
        instructions: TTS_INSTRUCTIONS,
        signal: controller.signal
      });
      if (ttsBlobCache.size >= 24) ttsBlobCache.delete(ttsBlobCache.keys().next().value);
      ttsBlobCache.set(cacheKey, blob);
    }
    if (activeTTSAbort === controller) activeTTSAbort = null;
    ui.ttsBusy = false;
    if (ui.view === "chat") renderApp();
    return await playAudio(blob, {
      rate,
      onStart,
      onError: () => {}
    });
  } catch (error) {
    if (error?.name === "AbortError") return false;
    if (manual) showToast("TTS 大模型暂时不可用，已切换为浏览器朗读。", "warn");
    return false;
  } finally {
    window.clearTimeout(timeout);
    if (activeTTSAbort === controller) activeTTSAbort = null;
    if (ui.ttsBusy) {
      ui.ttsBusy = false;
      if (ui.view === "chat") renderApp();
    }
  }
}

function voiceErrorEvent(error) {
  const name = error?.name || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return { error: "not-allowed", message: sttErrorMessage(error) };
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return { error: "no-microphone", message: sttErrorMessage(error) };
  }
  if (name === "NotReadableError") {
    return { error: "mic-busy", message: sttErrorMessage(error) };
  }
  if (name === "UnsupportedError") {
    return { error: "unsupported", message: sttErrorMessage(error) };
  }
  return { error: "stt-error", message: sttErrorMessage(error) };
}

function startVoiceInput(options = {}) {
  cancelVoiceInput();
  if (sttReady() && recordingSupported()) {
    const session = {
      mode: "stt",
      cancelled: false,
      controller: new AbortController()
    };
    activeVoiceSession = session;
    const config = sttResolvedConfig();
    startRecording({
      timeout: options.timeout || 14000,
      onStart: () => {
        if (!session.cancelled) options.onStart?.();
      },
      onStop: async ({ blob, mimeType }) => {
        if (session.cancelled) return;
        options.onInterim?.("正在识别…");
        try {
          const transcript = await transcribeSpeech({
            baseUrl: config.baseUrl,
            apiKey: config.apiKey,
            model: config.model,
            language: config.language,
            blob,
            filename: `milo-speech.${mimeExtension(mimeType)}`,
            signal: session.controller.signal
          });
          if (!session.cancelled) options.onResult?.(transcript, [transcript]);
        } catch (error) {
          if (!session.cancelled) options.onError?.(voiceErrorEvent(error));
        } finally {
          if (activeVoiceSession === session) activeVoiceSession = null;
          if (!session.cancelled) options.onEnd?.();
        }
      },
      onError: (error) => {
        if (session.cancelled) return;
        if (activeVoiceSession === session) activeVoiceSession = null;
        options.onError?.(voiceErrorEvent(error));
        options.onEnd?.();
      }
    }).catch((error) => {
      if (session.cancelled) return;
      if (activeVoiceSession === session) activeVoiceSession = null;
      options.onError?.(voiceErrorEvent(error));
      options.onEnd?.();
    });
    return true;
  }
  if (speechSupported()) {
    const session = { mode: "browser", cancelled: false };
    activeVoiceSession = session;
    return startListening({
      ...options,
      onEnd: (text) => {
        if (activeVoiceSession === session) activeVoiceSession = null;
        options.onEnd?.(text);
      }
    });
  }
  options.onError?.({ error: "unsupported", message: "当前浏览器不支持语音输入。" });
  options.onEnd?.();
  return false;
}

function finishVoiceInput() {
  if (!activeVoiceSession) return;
  if (activeVoiceSession.mode === "stt") stopRecording();
  else stopListening();
}

function cancelVoiceInput() {
  const session = activeVoiceSession;
  if (!session) {
    cancelRecording();
    stopListening();
    return;
  }
  session.cancelled = true;
  if (session.mode === "stt") {
    session.controller?.abort();
    cancelRecording();
  } else {
    stopListening();
  }
  activeVoiceSession = null;
}

async function speakChatReply(message, options = {}) {
  const { manual = false } = options;
  const text = message?.en;
  if (!text || (!state.settings.sound && !manual)) return false;

  if (ttsReady()) {
    const played = await playTTSModel(text, {
      manual,
      rate: Number(state.settings.rate) || 0.88,
      onStart: markListenStarted
    });
    if (played) return true;
  } else if (manual && !("speechSynthesis" in window)) {
    showToast("当前浏览器无法朗读，请到家长中心配置 TTS 大模型。", "warn");
  }

  return speakText(text, {
    lang: "en-US",
    rate: Number(state.settings.rate) || 0.88,
    onStart: markListenStarted,
    onError: () => {
      if (manual) showToast("当前浏览器无法朗读，请到家长中心配置 TTS 大模型。", "warn");
    }
  });
}

async function respondToChat(userText) {
  let reply;
  if (llmReady()) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 34000);
    try {
      const messages = [
        { role: "system", content: buildSystemPrompt(state) },
        ...state.chatHistory.slice(-14).map((message) => ({
          role: message.role === "assistant" ? "assistant" : "user",
          content: message.en
        }))
      ];
      const content = await askLLM({
        baseUrl: state.llm.baseUrl,
        apiKey: state.llm.apiKey,
        model: state.llm.model,
        messages,
        signal: controller.signal
      });
      reply = { en: content, zh: "", suggestions: [], source: "llm" };
    } catch (error) {
      reply = makeLocalReply(userText, state);
      reply.source = "local-fallback";
      showToast("大模型暂时没连上，Milo 先用离线陪聊模式回答你。", "warn");
    } finally {
      window.clearTimeout(timeout);
    }
  } else {
    reply = makeLocalReply(userText, state);
  }

  const assistantMessage = {
    id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role: "assistant",
    en: reply.en,
    zh: reply.zh || "",
    suggestions: reply.suggestions || [],
    source: reply.source || "local"
  };
  state.chatHistory.push(assistantMessage);
  state.chatHistory = state.chatHistory.slice(-40);
  state.stats.chatCount += 1;
  const newBadge = awardBadge(state, "chatterbox");
  saveState(state);
  ui.chatBusy = false;
  ui.chatInterim = "";
  renderApp();
  playSfx("pop", state.settings.sound);
  if (newBadge) {
    launchConfetti(state.settings.reducedMotion);
    window.setTimeout(() => showToast("解锁新徽章：聊天小达人 💬", "success"), 500);
  }
  window.setTimeout(() => speakChatReply(assistantMessage), 180);
}

async function sendChatMessage(rawText) {
  const text = String(rawText || "").trim().slice(0, 400);
  if (!text || ui.chatBusy) return;
  ensureChat();
  cancelVoiceInput();
  stopAudio();
  cancelTTS();
  ui.chatListening = false;
  ui.chatInterim = "";
  ui.chatDraft = "";
  state.chatHistory.push({
    id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role: "user",
    en: text
  });
  state.chatHistory = state.chatHistory.slice(-40);
  saveState(state);
  ui.chatBusy = true;
  renderApp();
  await respondToChat(text);
}

function startChatVoice() {
  if (ui.chatListening) {
    if (ui.chatInterim.includes("识别")) {
      cancelVoiceInput();
      ui.chatListening = false;
      ui.chatInterim = "";
      renderApp();
      return;
    }
    finishVoiceInput();
    if (sttReady() && recordingSupported()) ui.chatInterim = "正在用 STT 大模型识别…";
    renderApp();
    return;
  }
  if (!voiceInputSupported()) {
    showToast(sttReady() ? "当前浏览器不支持麦克风录音，可以在输入框里打字和 Milo 聊天。" : "当前浏览器不支持语音识别，可以在输入框里打字和 Milo 聊天。", "warn");
    document.getElementById("chat-input")?.focus();
    return;
  }
  if (ui.chatBusy) return;
  cancelTTS();
  ui.chatListening = true;
  ui.chatInterim = sttReady() && recordingSupported() ? "请说英语，说完再点一次麦克风结束。" : "";
  playSfx("listen", state.settings.sound);
  renderApp();
  startVoiceInput({
    onStart: () => {
      const live = document.querySelector("[data-chat-interim]");
      if (live) live.textContent = sttReady() && recordingSupported() ? "请说英语，说完再点一次麦克风结束。" : "请用英语或中文说出你的想法";
    },
    onInterim: (text) => {
      ui.chatInterim = text === "正在识别…" ? "正在用 STT 大模型识别…" : text;
      const live = document.querySelector("[data-chat-interim]");
      if (live) live.textContent = ui.chatInterim;
    },
    onResult: (transcript) => {
      ui.chatListening = false;
      ui.chatInterim = "";
      sendChatMessage(transcript);
    },
    onError: (event) => {
      ui.chatListening = false;
      ui.chatInterim = "";
      const code = event?.error || "unknown";
      const message = code === "not-allowed" || code === "service-not-allowed"
        ? "麦克风权限没有打开，请在浏览器里允许麦克风，或直接打字聊天。"
        : code === "no-speech"
          ? "我没有听清，点一下麦克风再说一次吧。"
          : code === "no-microphone"
            ? event.message || "没有检测到麦克风，请检查设备连接。"
            : code === "mic-busy"
              ? event.message || "麦克风正被其他应用占用，请关闭占用后重试。"
              : code === "stt-error"
                ? event.message || "STT 大模型暂时不可用，请检查设置，或直接打字聊天。"
                : code === "unsupported"
                  ? event.message || "当前浏览器不支持语音输入，可以打字聊天。"
                  : "语音识别暂时走神了，可以打字或再试一次。";
      showToast(message, "warn");
      renderApp();
    },
    onEnd: () => {
      if (ui.chatListening) {
        ui.chatListening = false;
        ui.chatInterim = "";
        renderApp();
      }
    }
  });
}

function quickChat(topicId) {
  const topic = quickTopics.find((item) => item.id === topicId) || quickTopics[0];
  if (ui.view === "chat") {
    sendChatMessage(topic.prompt);
  } else {
    ui.pendingChatPrompt = topic.prompt;
    ui.autoGreetChat = false;
    navigate("chat");
  }
}

/* ---------- Settings and utility actions ---------- */

function applyMotionSetting() {
  document.documentElement.dataset.motion = state.settings.reducedMotion ? "reduced" : "full";
}

function formError(message, type = "error", targetId = "llm-test-result") {
  const target = document.getElementById(targetId);
  if (!target) {
    showToast(message, type === "success" ? "success" : "warn");
    return;
  }
  target.className = `test-result is-visible ${type}`;
  target.innerHTML = `${icon(type === "success" ? "check" : "info", 17)} <span>${escapeHtml(message)}</span>`;
}

function saveLearningSettings(form) {
  const data = new FormData(form);
  state.profile.name = String(data.get("childName") || "").trim().slice(0, 12) || "小探险家";
  state.profile.interest = String(data.get("interest") || "animals");
  state.settings.dailyGoal = Number(data.get("dailyGoal")) || 15;
  state.settings.rate = Number(data.get("rate")) || 0.88;
  state.settings.sound = Boolean(data.get("sound"));
  state.settings.reducedMotion = Boolean(data.get("reducedMotion"));
  saveState(state);
  applyMotionSetting();
  closeModal();
  renderApp();
  playSfx("success", state.settings.sound);
  showToast("设置已保存，Milo 记住啦！", "success");
}

function validateLLMFields(data) {
  const enabled = Boolean(data.get("enabled"));
  const provider = String(data.get("provider") || "custom");
  const baseUrl = String(data.get("baseUrl") || "").trim();
  const model = String(data.get("model") || "").trim();
  const apiKey = String(data.get("apiKey") || "").trim();
  if (enabled && (!baseUrl || !model)) return "启用大模型前，请先填写接口地址和模型名称。";
  if (baseUrl && !/^https?:\/\//i.test(baseUrl)) return "接口地址需要以 http:// 或 https:// 开头。";
  if (enabled && provider !== "custom" && !apiKey) return "请填写 API Key，或切换到自定义本地接口。";
  const tts = readTTSForm(data, baseUrl, apiKey);
  if (tts.enabled && (!tts.baseUrl || !tts.model || !tts.voice)) return "启用 TTS 大模型前，请先填写接口地址、模型和音色。";
  if (tts.baseUrl && !/^https?:\/\//i.test(tts.baseUrl)) return "TTS 接口地址需要以 http:// 或 https:// 开头。";
  if (tts.enabled && tts.provider !== "custom" && !tts.effectiveApiKey) return "请填写 TTS API Key，或让 TTS 与聊天模型使用同一接口以复用 Key。";
  const stt = readSTTForm(data, baseUrl, apiKey);
  if (stt.enabled && (!stt.baseUrl || !stt.model)) return "启用 STT 大模型前，请先填写接口地址和模型。";
  if (stt.baseUrl && !/^https?:\/\//i.test(stt.baseUrl)) return "STT 接口地址需要以 http:// 或 https:// 开头。";
  if (stt.enabled && stt.provider !== "custom" && !stt.effectiveApiKey) return "请填写 STT API Key，或让 STT 与聊天模型使用同一接口以复用 Key。";
  return "";
}

function readTTSForm(data, chatBaseUrl, chatApiKey) {
  const enabled = Boolean(data.get("ttsEnabled"));
  const provider = String(data.get("ttsProvider") || "custom");
  const baseUrl = String(data.get("ttsBaseUrl") || "").trim().replace(/\/+$/, "");
  const model = String(data.get("ttsModel") || "").trim();
  const voice = String(data.get("ttsVoice") || "").trim();
  const apiKey = String(data.get("ttsApiKey") || "").trim();
  const normalizedChatBase = String(chatBaseUrl || "").trim().replace(/\/+$/, "");
  const reuseKey = baseUrl && baseUrl === normalizedChatBase ? String(chatApiKey || "").trim() : "";
  return { enabled, provider, baseUrl, model, voice, apiKey, effectiveApiKey: apiKey || reuseKey };
}

function readSTTForm(data, chatBaseUrl, chatApiKey) {
  const enabled = Boolean(data.get("sttEnabled"));
  const provider = String(data.get("sttProvider") || "custom");
  const baseUrl = String(data.get("sttBaseUrl") || "").trim().replace(/\/+$/, "");
  const model = String(data.get("sttModel") || "").trim();
  const language = String(data.get("sttLanguage") || "en");
  const apiKey = String(data.get("sttApiKey") || "").trim();
  const normalizedChatBase = String(chatBaseUrl || "").trim().replace(/\/+$/, "");
  const reuseKey = baseUrl && baseUrl === normalizedChatBase ? String(chatApiKey || "").trim() : "";
  return { enabled, provider, baseUrl, model, language, apiKey, effectiveApiKey: apiKey || reuseKey };
}

function saveLLMSettings(form) {
  if (ui.testingSTT) cancelSTTTest();
  const data = new FormData(form);
  const error = validateLLMFields(data);
  if (error) {
    formError(error, "error");
    return;
  }
  state.llm = {
    enabled: Boolean(data.get("enabled")),
    provider: String(data.get("provider") || "custom"),
    baseUrl: String(data.get("baseUrl") || "").trim(),
    model: String(data.get("model") || "").trim(),
    apiKey: String(data.get("apiKey") || "").trim()
  };
  const tts = readTTSForm(data, state.llm.baseUrl, state.llm.apiKey);
  state.tts = {
    enabled: tts.enabled,
    provider: tts.provider,
    baseUrl: tts.baseUrl,
    model: tts.model,
    voice: tts.voice,
    apiKey: tts.apiKey
  };
  const stt = readSTTForm(data, state.llm.baseUrl, state.llm.apiKey);
  state.stt = {
    enabled: stt.enabled,
    provider: stt.provider,
    baseUrl: stt.baseUrl,
    model: stt.model,
    language: stt.language,
    apiKey: stt.apiKey
  };
  saveState(state);
  closeModal();
  renderApp();
  playSfx("success", state.settings.sound);
  const enabledNames = [];
  if (state.llm.enabled) enabledNames.push("大模型聊天");
  if (state.tts.enabled) enabledNames.push("TTS 发音");
  if (state.stt.enabled) enabledNames.push("STT 识别");
  showToast(enabledNames.length ? `已启用：${enabledNames.join(" + ")}，去自由聊试试吧！` : "已保存，大模型聊天、TTS 与 STT 均保持关闭。", "success");
}

async function testLLMConnection(button) {
  const form = button.closest("form");
  if (!form || ui.testingLLM) return;
  const data = new FormData(form);
  const baseUrl = String(data.get("baseUrl") || "").trim();
  const model = String(data.get("model") || "").trim();
  const apiKey = String(data.get("apiKey") || "").trim();
  const provider = String(data.get("provider") || "custom");
  if (!baseUrl || !model) {
    formError("请先填写接口地址和模型名称。", "error");
    return;
  }
  if (provider !== "custom" && !apiKey) {
    formError("请先填写 API Key，再进行测试。", "error");
    return;
  }
  ui.testingLLM = true;
  const original = button.innerHTML;
  button.disabled = true;
  button.innerHTML = `${icon("rotate", 17)} 正在连接…`;
  formError("正在向模型发送一条小小测试消息…", "info");
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 22000);
  try {
    const content = await askLLM({
      baseUrl,
      apiKey,
      model,
      signal: controller.signal,
      messages: [
        { role: "system", content: "You are a friendly test assistant. Reply briefly." },
        { role: "user", content: "Say hello to a second-grade English learner in one short sentence." }
      ]
    });
    formError(`连接成功！模型回复：${content.slice(0, 90)}`, "success");
    playSfx("success", state.settings.sound);
  } catch (error) {
    let message = error?.message || "连接失败";
    if (error?.name === "AbortError") message = "请求超时（22 秒），请检查网络、接口地址或代理。";
    else if (/Failed to fetch|NetworkError|Load failed/i.test(message)) message = "无法连接：请检查网络、接口地址，或该服务是否允许浏览器跨域（CORS）。";
    formError(message, "error");
  } finally {
    window.clearTimeout(timeout);
    ui.testingLLM = false;
    button.disabled = false;
    button.innerHTML = original;
  }
}

async function testTTSConnection(button) {
  const form = button.closest("form");
  if (!form || ui.testingTTS) return;
  const data = new FormData(form);
  const chatBaseUrl = String(data.get("baseUrl") || "").trim();
  const chatApiKey = String(data.get("apiKey") || "").trim();
  const tts = readTTSForm(data, chatBaseUrl, chatApiKey);
  if (!tts.baseUrl || !tts.model || !tts.voice) {
    formError("请先填写 TTS 接口地址、模型和音色。", "error", "tts-test-result");
    return;
  }
  if (tts.provider !== "custom" && !tts.effectiveApiKey) {
    formError("请填写 TTS API Key，或与聊天模型使用同一接口以复用 Key。", "error", "tts-test-result");
    return;
  }
  ui.testingTTS = true;
  const original = button.innerHTML;
  button.disabled = true;
  button.innerHTML = `${icon("rotate", 17)} 正在合成试听…`;
  formError("正在调用 TTS 大模型合成试听语音…", "info", "tts-test-result");
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 28000);
  try {
    const blob = await synthesizeSpeech({
      baseUrl: tts.baseUrl,
      apiKey: tts.effectiveApiKey,
      model: tts.model,
      voice: tts.voice,
      input: "Hi! I'm Milo. Let's speak English together!",
      instructions: TTS_INSTRUCTIONS,
      signal: controller.signal
    });
    formError(`TTS 合成成功！收到 ${Math.max(1, Math.round(blob.size / 1024))} KB 音频，正在播放试听…`, "success", "tts-test-result");
    playSfx("success", state.settings.sound);
    playAudio(blob, { rate: Number(state.settings.rate) || 0.88 }).then((played) => {
      if (!played) formError("TTS 合成成功，但浏览器没有自动播放；请再次点击“合成并试听一句”。", "info", "tts-test-result");
    });
  } catch (error) {
    let message = error?.message || "TTS 连接失败";
    if (error?.name === "AbortError") message = "TTS 请求超时（28 秒），请检查网络、接口地址或代理。";
    else if (/Failed to fetch|NetworkError|Load failed/i.test(message)) message = "无法连接 TTS：请检查网络、接口地址，或该服务是否允许浏览器跨域（CORS）。";
    formError(message, "error", "tts-test-result");
  } finally {
    window.clearTimeout(timeout);
    ui.testingTTS = false;
    button.disabled = false;
    button.innerHTML = original;
  }
}

function mimeExtension(mimeType = "") {
  const type = String(mimeType).toLowerCase();
  if (type.includes("mp4") || type.includes("m4a")) return "mp4";
  if (type.includes("ogg")) return "ogg";
  if (type.includes("wav")) return "wav";
  return "webm";
}

function sttErrorMessage(error) {
  const name = error?.name || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") return "麦克风权限没有打开，请在浏览器地址栏允许麦克风后重试。";
  if (name === "NotFoundError" || name === "DevicesNotFoundError") return "没有检测到麦克风，请检查设备连接。";
  if (name === "NotReadableError") return "麦克风正被其他应用占用，请关闭占用后重试。";
  if (name === "UnsupportedError") return "当前浏览器不支持麦克风录音，请使用最新版 Chrome、Edge 或 Safari。";
  if (name === "AbortError") return "STT 请求超时，请检查网络、接口地址或代理。";
  const message = error?.message || "STT 连接失败";
  if (/Failed to fetch|NetworkError|Load failed/i.test(message)) return "无法连接 STT：请检查网络、接口地址，或该服务是否允许浏览器跨域（CORS）。";
  return message;
}

function cancelSTTTest() {
  cancelRecording();
  if (ui.sttTestAbort) {
    ui.sttTestAbort.abort();
    ui.sttTestAbort = null;
  }
  ui.testingSTT = false;
  ui.sttTestRecording = false;
}

async function testSTTConnection(button) {
  if (ui.testingSTT) {
    if (ui.sttTestRecording) {
      formError("正在结束录音并识别…", "info", "stt-test-result");
      stopRecording();
    }
    return;
  }
  const form = button.closest("form");
  if (!form) return;
  const data = new FormData(form);
  const chatBaseUrl = String(data.get("baseUrl") || "").trim();
  const chatApiKey = String(data.get("apiKey") || "").trim();
  const stt = readSTTForm(data, chatBaseUrl, chatApiKey);
  if (!stt.baseUrl || !stt.model) {
    formError("请先填写 STT 接口地址和模型。", "error", "stt-test-result");
    return;
  }
  if (stt.provider !== "custom" && !stt.effectiveApiKey) {
    formError("请填写 STT API Key，或与聊天模型使用同一接口以复用 Key。", "error", "stt-test-result");
    return;
  }
  if (!recordingSupported()) {
    formError("当前浏览器不支持麦克风录音，请使用最新版 Chrome、Edge 或 Safari。", "error", "stt-test-result");
    return;
  }
  ui.testingSTT = true;
  ui.sttTestRecording = true;
  const original = button.innerHTML;
  button.innerHTML = `${icon("mic", 17)} 正在录音… 点击结束`;
  formError("请用英语说一句：Hello! I'm learning English. 说完后再点一次按钮结束。", "info", "stt-test-result");
  try {
    await startRecording({
      timeout: 10000,
      onStart: () => {
        button.innerHTML = `${icon("mic", 17)} 正在录音… 点击结束`;
      },
      onStop: async ({ blob, mimeType }) => {
        ui.sttTestRecording = false;
        button.disabled = true;
        button.innerHTML = `${icon("rotate", 17)} 正在识别…`;
        formError("正在上传录音并调用 STT 大模型识别…", "info", "stt-test-result");
        const controller = new AbortController();
        ui.sttTestAbort = controller;
        const timeout = window.setTimeout(() => controller.abort(), 32000);
        try {
          const text = await transcribeSpeech({
            baseUrl: stt.baseUrl,
            apiKey: stt.effectiveApiKey,
            model: stt.model,
            language: stt.language,
            blob,
            filename: `milo-stt-test.${mimeExtension(mimeType)}`,
            signal: controller.signal
          });
          formError(`STT 识别成功！识别结果：${text}`, "success", "stt-test-result");
          playSfx("success", state.settings.sound);
        } catch (error) {
          if (error?.name === "AbortError" && !ui.testingSTT) return;
          formError(sttErrorMessage(error), "error", "stt-test-result");
        } finally {
          window.clearTimeout(timeout);
          if (ui.sttTestAbort === controller) ui.sttTestAbort = null;
          ui.testingSTT = false;
          ui.sttTestRecording = false;
          button.disabled = false;
          button.innerHTML = original;
        }
      },
      onError: (error) => {
        ui.testingSTT = false;
        ui.sttTestRecording = false;
        button.disabled = false;
        button.innerHTML = original;
        formError(sttErrorMessage(error), "error", "stt-test-result");
      }
    });
  } catch (error) {
    ui.testingSTT = false;
    ui.sttTestRecording = false;
    button.disabled = false;
    button.innerHTML = original;
    formError(sttErrorMessage(error), "error", "stt-test-result");
  }
}

function exportProgress() {
  const exportData = {
    app: "Milo 英语星球",
    exportedAt: new Date().toISOString(),
    profile: state.profile,
    stats: state.stats,
    daily: state.daily,
    badges: state.badges,
    wordBook: state.wordBook,
    starHistory: state.starHistory,
    settings: state.settings
  };
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `milo-english-progress-${todayKey()}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  showToast("学习记录已导出为 JSON 文件。", "success");
}

async function installApp() {
  if (ui.installPrompt) {
    ui.installPrompt.prompt();
    const choice = await ui.installPrompt.userChoice.catch(() => null);
    ui.installPrompt = null;
    if (choice?.outcome === "accepted") showToast("安装成功！以后可以从桌面直接打开 Milo。", "success");
    renderApp();
    return;
  }
  openModal(`
    <div class="install-modal">
      <button class="modal-close" data-action="close-modal" type="button" aria-label="关闭">${icon("x", 20)}</button>
      <span class="install-icon">${icon("download", 28)}</span>
      <h2>把 Milo 添加到桌面</h2>
      <p>安装后可以像普通 App 一样全屏打开，已访问过的页面、图片和配音也会缓存到本地。</p>
      <div class="install-steps">
        <div><strong>iPhone / iPad · Safari</strong><p>点底部的“分享”按钮，再选“添加到主屏幕”。</p></div>
        <div><strong>Chrome / Edge · 电脑</strong><p>点地址栏右侧的安装图标，或浏览器菜单里的“安装 Milo 英语星球”。</p></div>
        <div><strong>Android · Chrome</strong><p>打开浏览器菜单，选择“安装应用”或“添加到主屏幕”。</p></div>
      </div>
      <button class="btn btn-primary btn-full" data-action="close-modal" type="button">知道啦</button>
    </div>`,
    { className: "install-shell", label: "添加到桌面" }
  );
}

function resetAllProgress() {
  cancelTTS();
  cancelVoiceInput();
  stopAudio();
  state = resetState();
  ui.activeUnitId = null;
  ui.unitTab = "words";
  ui.builder = null;
  ui.activeDialogueId = null;
  ui.dialogue = null;
  ui.practice = { key: "", status: "idle", heard: "", score: 0, message: "" };
  ui.chatListening = false;
  ui.chatInterim = "";
  ui.chatBusy = false;
  ui.ttsBusy = false;
  ui.chatDraft = "";
  ui.pendingChatPrompt = null;
  ui.onboardingShown = false;
  ui.testingTTS = false;
  ui.testingSTT = false;
  ui.sttTestRecording = false;
  ui.sttTestAbort = null;
  applyMotionSetting();
  closeModal();
  navigate("home");
  renderApp();
  showToast("学习进度已重置，一切可以重新开始。", "success");
}

/* ---------- Routing ---------- */

function parseRoute() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  let view = parts[0] || "home";
  if (!["home", "learn", "roleplay", "chat", "me"].includes(view)) view = "home";
  let sub = parts[1] || "";
  if (view === "learn" && !units.some((unit) => unit.id === sub)) sub = "";
  if (view === "roleplay" && !dialogues.some((dialogue) => dialogue.id === sub)) sub = "";
  return { view, sub };
}

function navigate(path, options = {}) {
  cancelVoiceInput();
  if (ui.testingSTT) cancelSTTTest();
  closeModal();
  const target = `#/${String(path).replace(/^#?\/?/, "")}`;
  ui.preserveDialogueOnce = Boolean(options.preserveDialogue);
  if (location.hash === target) {
    handleRoute({ force: true });
  } else {
    location.hash = target;
  }
}

function handleRoute(options = {}) {
  cancelVoiceInput();
  const route = parseRoute();
  const previous = `${ui.view}/${ui.sub}`;
  ui.view = route.view;
  ui.sub = route.sub;

  if (route.view === "learn" && route.sub) {
    const unit = units.find((item) => item.id === route.sub);
    const changed = ui.activeUnitId !== route.sub;
    ui.activeUnitId = route.sub;
    if (changed) {
      ui.unitTab = "words";
      resetBuilder(unit);
      ui.practice = { key: "", status: "idle", heard: "", score: 0, message: "" };
    }
    ensureBuilder(unit);
    addWordsToBook(state, unit.words);
    markUnitTab(unit.id, ui.unitTab, { silent: true });
  }

  if (route.view === "roleplay" && route.sub) {
    const dialogue = dialogues.find((item) => item.id === route.sub);
    const preserve = ui.preserveDialogueOnce;
    ui.preserveDialogueOnce = false;
    if (!preserve && (!ui.dialogue || ui.dialogue.id !== route.sub || ui.activeDialogueId !== route.sub)) {
      initDialogue(dialogue);
    } else if (!ui.dialogue || ui.dialogue.id !== route.sub) {
      initDialogue(dialogue);
    }
  }

  if (route.view === "chat") {
    ensureChat();
    ui.chatListening = false;
    cancelVoiceInput();
  }

  renderApp();
  if (previous !== `${route.view}/${route.sub}` || options.force) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  if (route.view === "chat") {
    if (ui.pendingChatPrompt) {
      const prompt = ui.pendingChatPrompt;
      ui.pendingChatPrompt = null;
      window.setTimeout(() => sendChatMessage(prompt), 220);
    } else if (ui.autoGreetChat) {
      ui.autoGreetChat = false;
      window.setTimeout(() => playAsset("chat-open.mp3", { label: "Milo 的招呼" }), 220);
    }
  }
  if (route.view === "roleplay" && route.sub) autoPlayDialogueTurn();
  if (!state.profile.onboarded && !ui.onboardingShown) {
    window.setTimeout(openOnboarding, 180);
  }
}

/* ---------- Event delegation ---------- */

function handleClick(event) {
  const backdrop = event.target.closest(".modal-backdrop");
  if (backdrop && event.target === backdrop && backdrop.dataset.modalClose !== "false") {
    if (ui.testingSTT) cancelSTTTest();
    closeModal();
    return;
  }
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (!action) return;

  if (!["close-modal", "toggle-key"].includes(action)) playSfx("tap", state.settings.sound);

  switch (action) {
    case "navigate":
      navigate(target.dataset.route || "home");
      break;
    case "continue-learning":
      openNextUnit();
      break;
    case "start-chat":
      closeModal();
      if (ui.view === "chat") {
        document.getElementById("chat-input")?.focus();
      } else {
        ui.autoGreetChat = true;
        navigate("chat");
      }
      break;
    case "quick-chat":
      quickChat(target.dataset.topic);
      break;
    case "open-unit":
      navigate(`learn/${target.dataset.id}`);
      break;
    case "open-dialogue": {
      const dialogue = dialogues.find((item) => item.id === target.dataset.id);
      if (!dialogue) break;
      closeModal();
      ui.activeDialogueId = dialogue.id;
      initDialogue(dialogue);
      navigate(`roleplay/${dialogue.id}`, { preserveDialogue: true });
      break;
    }
    case "play-welcome":
      playAsset("welcome.mp3", { label: "Milo 的欢迎词" });
      break;
    case "play-unit-audio":
      playAsset(target.dataset.audio, { label: target.dataset.label || "主题音频" });
      break;
    case "play-phonics-intro":
      playAsset("phonics-blend.mp3", { label: "拼读总动员" });
      break;
    case "speak-phrase":
    case "speak-sentence":
    case "speak-practice-sample":
    case "speak-dialogue-sample":
      speakSample(target.dataset.text || "");
      break;
    case "speak-word":
      speakSample(target.dataset.word || "");
      break;
    case "start-practice":
      startPracticeFromButton(target);
      break;
    case "self-report-practice": {
      const { key, target: practiceTarget, zh } = target.dataset;
      let groups = [];
      try { groups = JSON.parse(target.dataset.groups || "[]"); } catch { groups = []; }
      markPracticeSuccess(key, practiceTarget, zh, groups, "", false);
      renderApp();
      break;
    }
    case "set-unit-tab": {
      const unit = currentUnit();
      if (!unit) break;
      ui.unitTab = target.dataset.tab || "words";
      ui.practice = { key: "", status: "idle", heard: "", score: 0, message: "" };
      if (ui.unitTab === "sentences") ensureBuilder(unit);
      markUnitTab(unit.id, ui.unitTab);
      renderApp();
      break;
    }
    case "select-phonics":
      ui.activePhonicsId = target.dataset.id || "cat";
      ui.practice = { key: "", status: "idle", heard: "", score: 0, message: "" };
      renderApp();
      break;
    case "play-phonics":
      triggerBlendAnimation();
      playAsset(target.dataset.audio, { label: `${target.dataset.word || ""} 拼读` });
      break;
    case "replay-blend":
      triggerBlendAnimation();
      window.setTimeout(() => {
        const selected = phonics.find((item) => item.id === ui.activePhonicsId) || phonics[0];
        playAsset(selected.audio, { label: `${selected.word} 拼读` });
      }, 300);
      break;
    case "add-builder-token": {
      if (!ui.builder || ui.builder.solved) break;
      const token = target.dataset.token || "";
      const used = ui.builder.selected.filter((item) => item === token).length;
      const total = ui.builder.pool.filter((item) => item === token).length;
      if (used >= total) break;
      ui.builder.selected.push(token);
      ui.builder.message = "";
      playSfx("pop", state.settings.sound);
      renderApp();
      break;
    }
    case "remove-builder-token": {
      if (!ui.builder || ui.builder.solved) break;
      const index = Number(target.dataset.index);
      if (Number.isInteger(index)) ui.builder.selected.splice(index, 1);
      ui.builder.message = "";
      renderApp();
      break;
    }
    case "clear-builder": {
      const unit = currentUnit();
      if (!unit) break;
      resetBuilder(unit);
      renderApp();
      break;
    }
    case "check-builder": {
      const unit = currentUnit();
      if (!unit || !ui.builder) break;
      if (ui.builder.solved) {
        speakSample(unit.builder.answer);
        break;
      }
      if (ui.builder.selected.length < ui.builder.pool.length) {
        ui.builder.message = "还差几个单词，把全部单词都用上吧。";
        ui.builder.tries += 1;
        playSfx("error", state.settings.sound);
        renderApp();
        break;
      }
      if (normalizeText(ui.builder.selected.join(" ")) === normalizeText(unit.builder.answer)) {
        ui.builder.solved = true;
        ui.builder.message = `太棒了！完整句子是：${unit.builder.answer}`;
        addStars(state, 4, "sentence-builder");
        state.stats.builderCount += 1;
        const newBadge = awardBadge(state, "builder");
        saveState(state);
        syncStatsUI();
        playSfx("success", state.settings.sound);
        launchConfetti(state.settings.reducedMotion);
        if (newBadge) window.setTimeout(() => showToast("解锁新徽章：句子建筑师 🧩", "success"), 500);
      } else {
        ui.builder.tries += 1;
        ui.builder.message = "顺序还差一点点。先点“重新排”，再听一遍示范找找线索。";
        playSfx("error", state.settings.sound);
      }
      renderApp();
      break;
    }
    case "play-builder-answer": {
      const unit = currentUnit();
      if (unit) speakSample(unit.builder.answer);
      break;
    }
    case "play-dialogue-turn": {
      const dialogue = currentDialogue();
      if (dialogue && ui.dialogue) playAsset(dialogue.turns[ui.dialogue.index].audio, { label: "Milo 的台词" });
      break;
    }
    case "dialogue-listen":
      startDialogueListening();
      break;
    case "dialogue-option": {
      const dialogue = currentDialogue();
      if (!dialogue || !ui.dialogue || ui.dialogue.feedback?.tone === "success") break;
      const option = dialogue.turns[ui.dialogue.index].options[Number(target.dataset.index)];
      if (!option) break;
      if (option.correct) dialogueCorrect(dialogue, option.text, false);
      else dialogueWrong(option.hint || "再想一想，Milo 可以给你一点提示。");
      break;
    }
    case "dialogue-next":
      advanceDialogue();
      break;
    case "restart-dialogue": {
      const dialogue = currentDialogue();
      if (!dialogue) break;
      initDialogue(dialogue);
      renderApp();
      autoPlayDialogueTurn();
      break;
    }
    case "replay-dialogue":
      replayDialogue(target.dataset.id || ui.activeDialogueId);
      break;
    case "reward-to-chat":
      closeModal();
      ui.autoGreetChat = false;
      navigate("chat");
      break;
    case "chat-mic":
      startChatVoice();
      break;
    case "speak-message": {
      const message = state.chatHistory[Number(target.dataset.index)];
      if (!message) break;
      if (message.audio) playAsset(message.audio, { label: "Milo 的招呼" });
      else speakChatReply(message, { manual: true });
      break;
    }
    case "chat-suggestion":
      sendChatMessage(target.dataset.text || "");
      break;
    case "play-chat-open":
      playAsset("chat-open.mp3", { label: "Milo 的招呼" });
      break;
    case "clear-chat":
      openConfirm({
        title: "清空聊天记录？",
        text: "Milo 会忘记你们之前聊过的话题，但星星、徽章和学习进度不会受影响。",
        confirmLabel: "清空聊天",
        action: "confirm-clear-chat"
      });
      break;
    case "confirm-clear-chat":
      cancelTTS();
      cancelVoiceInput();
      stopAudio();
      state.chatHistory = [];
      saveState(state);
      closeModal();
      ensureChat();
      renderApp();
      showToast("聊天记录已经清空，可以重新开始聊天啦。", "success");
      break;
    case "open-settings":
      openSettings(target.dataset.tab || "learning");
      break;
    case "settings-tab":
      ui.settingsTab = target.dataset.tab || "learning";
      renderSettingsModal();
      break;
    case "toggle-key": {
      const input = target.closest(".secret-input")?.querySelector("input") || document.getElementById("llm-api-key");
      if (input) input.type = input.type === "password" ? "text" : "password";
      break;
    }
    case "test-llm":
      testLLMConnection(target);
      break;
    case "test-tts":
      testTTSConnection(target);
      break;
    case "test-stt":
      testSTTConnection(target);
      break;
    case "reset-progress":
      openConfirm({
        title: "重置全部学习进度？",
        text: "星星、徽章、单词本、聊天记录、学习设置和大模型配置都会被清空，且无法恢复。",
        confirmLabel: "确认重置",
        action: "confirm-reset"
      });
      break;
    case "confirm-reset":
      resetAllProgress();
      break;
    case "export-progress":
      exportProgress();
      break;
    case "install-app":
      installApp();
      break;
    case "close-modal":
      if (ui.testingSTT) cancelSTTTest();
      closeModal();
      break;
    case "skip-onboarding": {
      const form = target.closest("form");
      finishOnboarding(form, true);
      break;
    }
    default:
      break;
  }
}

function handleSubmit(event) {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const kind = form.dataset.form;
  if (kind === "chat") {
    const input = form.querySelector('input[name="message"]');
    const text = input?.value || "";
    ui.chatDraft = "";
    sendChatMessage(text);
  } else if (kind === "onboarding") {
    finishOnboarding(form, false);
  } else if (kind === "settings-learning") {
    saveLearningSettings(form);
  } else if (kind === "settings-ai") {
    saveLLMSettings(form);
  }
}

function handleInput(event) {
  if (event.target.id === "chat-input") ui.chatDraft = event.target.value;
  if (event.target.id === "voice-rate") {
    const output = document.getElementById("rate-output");
    if (output) output.textContent = `${Number(event.target.value).toFixed(2)}×`;
  }
}

function handleChange(event) {
  if (event.target.name === "provider" && event.target.closest('form[data-form="settings-ai"]')) {
    const preset = providers[event.target.value] || providers.custom;
    const form = event.target.closest("form");
    const baseInput = form?.querySelector('[name="baseUrl"]');
    const modelInput = form?.querySelector('[name="model"]');
    if (baseInput) baseInput.value = preset.baseUrl || "";
    if (modelInput) modelInput.value = preset.model || "";
  }
  if (event.target.name === "ttsProvider" && event.target.closest('form[data-form="settings-ai"]')) {
    const preset = ttsProviders[event.target.value] || ttsProviders.custom;
    const form = event.target.closest("form");
    const baseInput = form?.querySelector('[name="ttsBaseUrl"]');
    const modelInput = form?.querySelector('[name="ttsModel"]');
    const voiceInput = form?.querySelector('[name="ttsVoice"]');
    if (baseInput) baseInput.value = preset.baseUrl || "";
    if (modelInput) modelInput.value = preset.model || "";
    if (voiceInput) voiceInput.value = preset.voice || "";
  }
  if (event.target.name === "sttProvider" && event.target.closest('form[data-form="settings-ai"]')) {
    const preset = sttProviders[event.target.value] || sttProviders.custom;
    const form = event.target.closest("form");
    const baseInput = form?.querySelector('[name="sttBaseUrl"]');
    const modelInput = form?.querySelector('[name="sttModel"]');
    if (baseInput) baseInput.value = preset.baseUrl || "";
    if (modelInput) modelInput.value = preset.model || "";
  }
}

function handleKeydown(event) {
  if (event.key !== "Escape") return;
  const backdrop = document.querySelector(".modal-backdrop");
  if (backdrop) {
    if (backdrop.dataset.modalClose !== "false") {
      if (ui.testingSTT) cancelSTTTest();
      closeModal();
    }
    return;
  }
  if (ui.chatListening || ui.dialogue?.listening || ui.practice.status === "listening") {
    cancelVoiceInput();
    ui.chatListening = false;
    if (ui.dialogue) ui.dialogue.listening = false;
    if (ui.practice.status === "listening") {
      ui.practice = { ...ui.practice, status: "try", heard: "", message: "已取消语音输入，可以再点麦克风重新说一次。" };
    }
    renderApp();
  }
}

function setupPWA() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    ui.installPrompt = event;
    if (ui.view === "me") renderApp();
  });
  window.addEventListener("appinstalled", () => {
    ui.installPrompt = null;
    showToast("Milo 已安装到桌面，可以随时打开啦！", "success");
    if (ui.view === "me") renderApp();
  });
  window.addEventListener("online", () => showToast("网络恢复啦，可以继续和大模型聊天。", "success"));
  window.addEventListener("offline", () => showToast("现在处于离线状态，已缓存的课程和音频仍可使用。", "warn"));
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

function init() {
  applyMotionSetting();
  setupPWA();
  document.addEventListener("click", handleClick);
  document.addEventListener("submit", handleSubmit);
  document.addEventListener("input", handleInput);
  document.addEventListener("change", handleChange);
  document.addEventListener("keydown", handleKeydown);
  window.addEventListener("hashchange", () => handleRoute());
  if (!location.hash || location.hash === "#") history.replaceState(null, "", "#/home");
  handleRoute({ force: true });
}

init();
