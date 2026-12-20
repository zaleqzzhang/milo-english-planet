import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

const requiredImages = [
  "hero-milo.webp",
  "mascot-avatar.webp",
  "scene-hello.webp",
  "scene-picnic.webp",
  "scene-zoo.webp",
  "scene-routine.webp",
  "scene-weather.webp",
  "scene-party.webp"
];

const requiredAudio = [
  "welcome.mp3", "welcome-cn.mp3", "great.mp3", "try-again.mp3", "listen.mp3", "reward.mp3", "chat-open.mp3",
  "phonics-blend.mp3", "phonics-cat.mp3", "phonics-map.mp3", "phonics-bed.mp3", "phonics-sun.mp3", "phonics-fish.mp3",
  "u1-greet.mp3", "u1-feelings.mp3", "u2-fruit.mp3", "u2-yum.mp3", "u3-animals.mp3", "u3-see.mp3",
  "u4-routine.mp3", "u4-routine-sentence.mp3", "u5-weather.mp3", "u5-weather-sentence.mp3", "u6-party.mp3", "u6-party-sentence.mp3",
  "d-greet-1.mp3", "d-greet-2.mp3", "d-greet-3.mp3", "d-greet-4.mp3",
  "d-picnic-1.mp3", "d-picnic-2.mp3", "d-picnic-3.mp3", "d-picnic-4.mp3",
  "d-zoo-1.mp3", "d-zoo-2.mp3", "d-zoo-3.mp3", "d-zoo-4.mp3",
  "d-party-1.mp3", "d-party-2.mp3", "d-party-3.mp3", "d-party-4.mp3"
];

const requiredCore = [
  "index.html",
  "styles.css",
  "manifest.webmanifest",
  "sw.js",
  "assets/icon.svg",
  "assets/favicon.ico",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "js/app.js",
  "js/core.js",
  "js/chat.js",
  "js/data.js",
  "js/icons.js"
];

for (const file of requiredCore) {
  if (!fs.existsSync(path.join(root, file))) errors.push(`缺少核心文件：${file}`);
}

for (const file of requiredImages) {
  const fullPath = path.join(root, "public/images", file);
  if (!fs.existsSync(fullPath)) errors.push(`缺少插图：${file}`);
  else if (fs.statSync(fullPath).size < 20_000) errors.push(`插图过小或损坏：${file}`);
}

for (const file of requiredAudio) {
  const fullPath = path.join(root, "public/audio", file);
  if (!fs.existsSync(fullPath)) errors.push(`缺少音频：${file}`);
  else if (fs.statSync(fullPath).size < 5_000) errors.push(`音频过小或损坏：${file}`);
}

const sourceText = ["index.html", "js/app.js", "js/data.js", "js/core.js", "js/chat.js"]
  .map((file) => fs.readFileSync(path.join(root, file), "utf8"))
  .join("\n");

if (/public\/images\/[^"'\s]+\.png/.test(sourceText)) {
  errors.push("发现仍指向 PNG 插图的引用；生产插图应使用 WebP。");
}

if (errors.length) {
  console.error(`检查失败（${errors.length} 项）：`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`检查通过：${requiredImages.length} 张插图、${requiredAudio.length} 段音频、${requiredCore.length} 个核心文件均完整。`);
