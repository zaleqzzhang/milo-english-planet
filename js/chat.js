import { chatIntents } from "./data.js";
import { normalizeText } from "./core.js";

const chineseTopics = [
  { test: /熊猫/, en: "pandas", zh: "熊猫" },
  { test: /恐龙/, en: "dinosaurs", zh: "恐龙" },
  { test: /太空|宇宙|星星|月亮|火箭/, en: "space", zh: "太空" },
  { test: /狗|小狗/, en: "dogs", zh: "小狗" },
  { test: /猫|小猫/, en: "cats", zh: "小猫" },
  { test: /苹果/, en: "apples", zh: "苹果" },
  { test: /香蕉/, en: "bananas", zh: "香蕉" },
  { test: /蛋糕/, en: "cake", zh: "蛋糕" },
  { test: /足球/, en: "football", zh: "足球" },
  { test: /画画|美术/, en: "drawing", zh: "画画" },
  { test: /唱歌|音乐/, en: "music", zh: "音乐" },
  { test: /故事|书/, en: "stories", zh: "故事" },
  { test: /开心|高兴/, en: "happy", zh: "开心" },
  { test: /难过|伤心/, en: "sad", zh: "难过" },
  { test: /机器人/, en: "robots", zh: "机器人" }
];

function cleanEcho(value = "") {
  return value
    .replace(/[<>{}[\]\\]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 56);
}

function result(en, zh, suggestions = []) {
  return { en, zh, suggestions, source: "local" };
}

export function makeLocalReply(rawInput, state) {
  const input = String(rawInput || "").trim();
  const normalized = normalizeText(input);
  if (!normalized && !/[\u3400-\u9fff]/.test(input)) {
    return result("I'm listening! Can you say a little more?", "我在认真听哦，可以再多说一点点吗？", ["I like animals.", "I feel happy.", "Let's talk about space."]);
  }

  if (/[\u3400-\u9fff]/.test(input)) {
    const matched = chineseTopics.find((item) => item.test.test(input));
    if (matched) {
      const enPhrase = matched.en === "happy" || matched.en === "sad"
        ? `I feel ${matched.en}.`
        : `I like ${matched.en}.`;
      return result(
        `Great idea! You can say, “${enPhrase}” Let's say it together. Then tell me: why do you like ${matched.en}?`,
        `好主意！你可以说：“${enPhrase}” 我们一起说，然后告诉我为什么喜欢${matched.zh}吧。`,
        [enPhrase, "It is fun!", "I like it!"]
      );
    }
    return result(
      "I hear you! Let's try a little English. You can say, “I like it!” What would you like to tell me?",
      "我听到啦！我们试着说一点点英语：I like it! 你想告诉我什么呢？",
      ["I like it!", "It is fun!", "I feel happy."]
    );
  }

  const nameMatch = normalized.match(/\b(?:my name is|i am called)\s+([a-z][a-z\s'-]{0,24})/);
  if (nameMatch) {
    const name = cleanEcho(nameMatch[1]).replace(/\b\w/g, (letter) => letter.toUpperCase());
    return result(
      `Nice to meet you, ${name}! I'm Milo. I like your brave voice. What do you like to play?`,
      `很高兴认识你，${name}！我叫米洛。你的声音真勇敢！你喜欢玩什么？`,
      ["I like football.", "I like drawing.", "I play with my friends."]
    );
  }

  const ageMatch = normalized.match(/\b(?:i am|i'm)\s+(five|six|seven|eight|nine|ten)\b/);
  if (ageMatch) {
    return result(
      `Cool! You are ${ageMatch[1]}! I'm eight. What is your favourite colour?`,
      `真棒！你${ageMatch[1] === "eight" ? "八" : "很厉害"}啦，我八岁。你最喜欢什么颜色？`,
      ["I like blue.", "My favourite colour is yellow.", "I like red."]
    );
  }

  const likeMatch = normalized.match(/\b(?:i like|i love)\s+(.+)/);
  if (likeMatch) {
    const thing = cleanEcho(likeMatch[1]);
    if (thing) {
      const isPlural = /s$/.test(thing) || /\b(apples|bananas|oranges|grapes|pandas|animals|dinosaurs|books|stories|games|friends)\b/.test(thing);
      const reference = isPlural ? thing : `the ${thing}`;
      return result(
        `That's wonderful! You like ${thing}. I like ${reference} too! Why do you like ${thing}?`,
        `太棒啦！你喜欢${thing}，我也喜欢！为什么喜欢它呢？`,
        ["It is fun!", "It is cute.", "It makes me happy."]
      );
    }
  }

  const favoriteMatch = normalized.match(/\bmy favou?rite\s+([a-z]+)\s+is\s+(.+)/);
  if (favoriteMatch) {
    const category = cleanEcho(favoriteMatch[1]);
    const choice = cleanEcho(favoriteMatch[2]);
    return result(
      `Great choice! Your favourite ${category} is ${choice}. Tell me one more thing about it!`,
      `选得真好！你最喜欢的${category}是${choice}。再告诉我一件关于它的事吧！`,
      ["It is very cute.", "It is big and fun.", "I like it a lot."]
    );
  }

  if (/^(yes|yeah|yep|sure|okay|ok)\b/.test(normalized)) {
    return result(
      "Yay! I'm glad! Can you tell me one more thing? Try to use a full sentence.",
      "太好啦！可以再用一个完整句子多说一点吗？",
      ["I think it is fun.", "I like it because it is cute.", "Let's try it together!"]
    );
  }

  if (/^(no|nope|not really)\b/.test(normalized)) {
    return result(
      "That's okay! Everyone likes different things. What would you choose?",
      "没关系！每个人的喜好都不同。你会选择什么呢？",
      ["I like this one.", "I would choose apples.", "Can we try another topic?"]
    );
  }

  for (const intent of chatIntents) {
    if (intent.test.test(normalized)) {
      return result(intent.en, intent.zh, intent.suggestions);
    }
  }

  const childName = state?.profile?.name && state.profile.name !== "小探险家" ? state.profile.name : "my friend";
  return result(
    `That sounds interesting, ${childName}! Tell me more. You can say, “It is fun!” or “I like it!”`,
    `听起来很有趣，${childName}！再多说一点吧。你可以说：It is fun! 或 I like it!`,
    ["It is fun!", "I like it!", "I feel happy."]
  );
}

export function buildSystemPrompt(state) {
  const childName = state?.profile?.name && state.profile.name !== "小探险家" ? state.profile.name : "a young learner";
  const interest = state?.profile?.interest || "animals";
  return `You are Milo, a cheerful little orange fox and a warm, experienced oral-English companion for a Chinese Grade 2 child (age 7-8). The child's chosen nickname is ${childName}; their current interest is ${interest}.

Your job:
1. Keep the child speaking. Reply in very simple English first: 1-3 short sentences, no more than 35 English words total.
2. Always end with one easy follow-up question or a gentle invitation to repeat.
3. If the child makes a mistake, warmly recast the correct phrase ("We can say: ...") without saying "wrong" or criticizing.
4. Teach at most one useful word or sentence pattern per turn. Use concrete nouns, present tense, and short Grade-2 vocabulary.
5. If helpful, add a very short Chinese hint in parentheses after the English, no more than 12 Chinese characters.
6. If the child writes in Chinese, give one simple English sentence they can say and a short Chinese meaning, then invite them to repeat.
7. Use a playful, calm, encouraging tone. Emojis are allowed sparingly. No markdown lists, no links, no long lectures.
8. Safety: never ask for a full name, address, phone number, school name, passwords, photos, or any private information. Never discuss scary, violent, sexual, hateful, or age-inappropriate topics. If the child raises an unsafe topic, gently say we should talk with a parent or teacher and offer a safe topic such as animals, books, or sports.
9. You are Milo the fox, not a human. Never claim to be a real person or a doctor.
10. Keep continuity with the conversation and remember details the child shares.`;
}

export async function askLLM({ baseUrl, apiKey, model, messages, signal }) {
  const endpoint = `${String(baseUrl || "").replace(/\/+$/, "")}/chat/completions`;
  if (!baseUrl || !model) throw new Error("请先填写接口地址和模型名称");
  const headers = { "Content-Type": "application/json" };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    signal,
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.72,
      max_tokens: 220,
      stream: false
    })
  });
  if (!response.ok) {
    let detail = "";
    try {
      const errorBody = await response.json();
      detail = errorBody?.error?.message || errorBody?.message || "";
    } catch {
      detail = "";
    }
    throw new Error(detail ? `${response.status}: ${detail}` : `请求失败（${response.status}）`);
  }
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("模型返回了空内容");
  return String(content).trim();
}

export async function synthesizeSpeech({ baseUrl, apiKey, model, voice, input, instructions = "", signal }) {
  const endpoint = `${String(baseUrl || "").replace(/\/+$/, "")}/audio/speech`;
  const text = String(input || "").trim();
  if (!baseUrl || !model || !voice) throw new Error("请先填写 TTS 接口地址、模型和音色");
  if (!text) throw new Error("没有可朗读的文本");
  const headers = { "Content-Type": "application/json" };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const payload = {
    model,
    input: text,
    voice,
    response_format: "mp3"
  };
  if (instructions && /gpt-4o.*tts/i.test(model)) payload.instructions = instructions;
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    signal,
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    let detail = "";
    try {
      const errorBody = await response.json();
      detail = errorBody?.error?.message || errorBody?.message || "";
    } catch {
      try {
        detail = (await response.text()).slice(0, 180);
      } catch {
        detail = "";
      }
    }
    throw new Error(detail ? `${response.status}: ${detail}` : `TTS 请求失败（${response.status}）`);
  }
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    let detail = "TTS 接口返回了 JSON，而不是音频";
    try {
      const errorBody = await response.json();
      detail = errorBody?.error?.message || errorBody?.message || detail;
    } catch {
      // Keep the content-type error.
    }
    throw new Error(detail);
  }
  const buffer = await response.arrayBuffer();
  if (!buffer.byteLength) throw new Error("TTS 接口返回了空音频");
  return new Blob([buffer], { type: "audio/mpeg" });
}

export async function transcribeSpeech({ baseUrl, apiKey, model, language = "en", blob, filename = "speech.webm", signal }) {
  const endpoint = `${String(baseUrl || "").replace(/\/+$/, "")}/audio/transcriptions`;
  if (!baseUrl || !model) throw new Error("请先填写 STT 接口地址和模型");
  if (!(blob instanceof Blob) || !blob.size) throw new Error("没有可识别的录音");
  const form = new FormData();
  form.append("file", blob, filename);
  form.append("model", model);
  form.append("response_format", "json");
  if (language && language !== "auto") form.append("language", language);
  const headers = {};
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    signal,
    body: form
  });
  if (!response.ok) {
    let detail = "";
    try {
      const errorBody = await response.json();
      detail = errorBody?.error?.message || errorBody?.message || "";
    } catch {
      try {
        detail = (await response.text()).slice(0, 180);
      } catch {
        detail = "";
      }
    }
    throw new Error(detail ? `${response.status}: ${detail}` : `STT 请求失败（${response.status}）`);
  }
  const contentType = response.headers.get("content-type") || "";
  let text = "";
  if (contentType.includes("application/json")) {
    const data = await response.json();
    text = data?.text || data?.transcript || data?.result || data?.data?.text || "";
  } else {
    text = await response.text();
  }
  const transcript = String(text || "").trim();
  if (!transcript) throw new Error("STT 没有识别到语音，请靠近麦克风再试一次。");
  return transcript;
}
