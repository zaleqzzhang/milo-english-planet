export const units = [
  {
    id: "hello",
    number: 1,
    title: "Hello Island",
    titleZh: "你好小岛",
    eyebrow: "MEET & GREET",
    description: "学会打招呼、介绍名字，再大胆说出今天的心情。",
    goal: "能用 3 句话完成一次友好的英文自我介绍",
    scene: "scene-hello.webp",
    accent: "coral",
    badge: "友善小太阳",
    audio: "u1-greet.mp3",
    extraAudio: "u1-feelings.mp3",
    words: [
      { word: "hello", ipa: "/həˈləʊ/", zh: "你好", emoji: "👋", example: "Hello! I am Milo.", exampleZh: "你好！我是米洛。" },
      { word: "hi", ipa: "/haɪ/", zh: "嗨", emoji: "🙌", example: "Hi! Nice to see you.", exampleZh: "嗨！很高兴见到你。" },
      { word: "good morning", ipa: "/ɡʊd ˈmɔːnɪŋ/", zh: "早上好", emoji: "🌅", example: "Good morning, Lily!", exampleZh: "早上好，莉莉！" },
      { word: "name", ipa: "/neɪm/", zh: "名字", emoji: "🪪", example: "My name is Lily.", exampleZh: "我叫莉莉。" },
      { word: "happy", ipa: "/ˈhæpi/", zh: "开心的", emoji: "😄", example: "I am happy today.", exampleZh: "我今天很开心。" },
      { word: "excited", ipa: "/ɪkˈsaɪtɪd/", zh: "兴奋的", emoji: "🤩", example: "I am excited to play!", exampleZh: "我很兴奋能一起玩！" }
    ],
    sentences: [
      { en: "Hello! What's your name?", zh: "你好！你叫什么名字？" },
      { en: "My name is Lily.", zh: "我叫莉莉。" },
      { en: "Nice to meet you!", zh: "很高兴认识你！" }
    ],
    practice: [
      { en: "Hello! My name is Lily.", zh: "你好！我叫莉莉。", groups: [["hello"], ["my", "name"], ["lily"]] },
      { en: "I am happy today.", zh: "我今天很开心。", groups: [["i", "am", "happy"], ["happy", "today"]] }
    ],
    builder: { answer: "Nice to meet you!", tokens: ["meet", "you!", "Nice", "to"] },
    tip: "说名字时，把手轻轻放在胸前，微笑着说：My name is…"
  },
  {
    id: "picnic",
    number: 2,
    title: "Yummy Picnic",
    titleZh: "水果野餐会",
    eyebrow: "FOOD & SHARING",
    description: "认识香甜水果，用 I like… 表达喜好，学会分享。",
    goal: "能说出 6 种水果，并询问和回答喜欢什么水果",
    scene: "scene-picnic.webp",
    accent: "yellow",
    badge: "分享小甜心",
    audio: "u2-fruit.mp3",
    extraAudio: "u2-yum.mp3",
    words: [
      { word: "apple", ipa: "/ˈæpl/", zh: "苹果", emoji: "🍎", example: "I like apples.", exampleZh: "我喜欢苹果。" },
      { word: "banana", ipa: "/bəˈnɑːnə/", zh: "香蕉", emoji: "🍌", example: "This banana is yellow.", exampleZh: "这根香蕉是黄色的。" },
      { word: "orange", ipa: "/ˈɒrɪndʒ/", zh: "橙子", emoji: "🍊", example: "Do you like oranges?", exampleZh: "你喜欢橙子吗？" },
      { word: "grapes", ipa: "/ɡreɪps/", zh: "葡萄", emoji: "🍇", example: "The grapes are sweet.", exampleZh: "葡萄很甜。" },
      { word: "watermelon", ipa: "/ˈwɔːtəmelən/", zh: "西瓜", emoji: "🍉", example: "Let's share the watermelon.", exampleZh: "我们一起分西瓜吧。" },
      { word: "mango", ipa: "/ˈmæŋɡəʊ/", zh: "芒果", emoji: "🥭", example: "Mango is my favourite fruit.", exampleZh: "芒果是我最喜欢的水果。" }
    ],
    sentences: [
      { en: "I like apples.", zh: "我喜欢苹果。" },
      { en: "Do you like bananas?", zh: "你喜欢香蕉吗？" },
      { en: "Yes, I do. / No, I don't.", zh: "是的，我喜欢。/ 不，我不喜欢。" }
    ],
    practice: [
      { en: "I like apples.", zh: "我喜欢苹果。", groups: [["i", "like"], ["apple"]] },
      { en: "Do you like bananas?", zh: "你喜欢香蕉吗？", groups: [["do", "you", "like"], ["banana"]] }
    ],
    builder: { answer: "I like apples.", tokens: ["apples.", "like", "I"] },
    tip: "like 后面说水果时，常常加上小尾巴 s：apples、bananas、oranges。"
  },
  {
    id: "zoo",
    number: 3,
    title: "Zoo Adventure",
    titleZh: "动物园大冒险",
    eyebrow: "ANIMALS & WONDER",
    description: "认识可爱的动物朋友，用 I can see… 描述你看见的世界。",
    goal: "能说出 6 种动物，并描述它的大小、颜色和特点",
    scene: "scene-zoo.webp",
    accent: "teal",
    badge: "动物园探险家",
    audio: "u3-animals.mp3",
    extraAudio: "u3-see.mp3",
    words: [
      { word: "elephant", ipa: "/ˈelɪfənt/", zh: "大象", emoji: "🐘", example: "The elephant is big.", exampleZh: "大象很大。" },
      { word: "giraffe", ipa: "/dʒəˈrɑːf/", zh: "长颈鹿", emoji: "🦒", example: "The giraffe is tall.", exampleZh: "长颈鹿很高。" },
      { word: "monkey", ipa: "/ˈmʌŋki/", zh: "猴子", emoji: "🐒", example: "The monkey can climb.", exampleZh: "猴子会爬树。" },
      { word: "lion", ipa: "/ˈlaɪən/", zh: "狮子", emoji: "🦁", example: "The lion has a big mane.", exampleZh: "狮子有大大的鬃毛。" },
      { word: "panda", ipa: "/ˈpændə/", zh: "熊猫", emoji: "🐼", example: "I can see a cute panda.", exampleZh: "我能看到一只可爱的熊猫。" },
      { word: "penguin", ipa: "/ˈpeŋɡwɪn/", zh: "企鹅", emoji: "🐧", example: "The penguin likes the snow.", exampleZh: "企鹅喜欢雪。" }
    ],
    sentences: [
      { en: "What can you see?", zh: "你能看到什么？" },
      { en: "I can see a panda.", zh: "我能看到一只熊猫。" },
      { en: "It is big and cute.", zh: "它又大又可爱。" }
    ],
    practice: [
      { en: "I can see a panda.", zh: "我能看到一只熊猫。", groups: [["i", "can", "see"], ["panda"]] },
      { en: "It is big and cute.", zh: "它又大又可爱。", groups: [["it", "is", "big"], ["cute"]] }
    ],
    builder: { answer: "I can see a panda.", tokens: ["see", "panda.", "I", "a", "can"] },
    tip: "看到一只动物用 a panda；看到两只或更多，可以说 two pandas。"
  },
  {
    id: "routine",
    number: 4,
    title: "My Happy Day",
    titleZh: "我的一天",
    eyebrow: "DAILY ROUTINES",
    description: "从起床到入睡，用简单动词串起充实又快乐的一天。",
    goal: "能按顺序说出 6 个日常活动，并用 I… 介绍自己的一天",
    scene: "scene-routine.webp",
    accent: "sky",
    badge: "时间小管家",
    audio: "u4-routine.mp3",
    extraAudio: "u4-routine-sentence.mp3",
    words: [
      { word: "wake up", ipa: "/weɪk ʌp/", zh: "醒来", emoji: "⏰", example: "I wake up at seven.", exampleZh: "我七点醒来。" },
      { word: "brush my teeth", ipa: "/brʌʃ maɪ tiːθ/", zh: "刷牙", emoji: "🪥", example: "I brush my teeth every morning.", exampleZh: "我每天早上刷牙。" },
      { word: "eat breakfast", ipa: "/iːt ˈbrekfəst/", zh: "吃早餐", emoji: "🥣", example: "We eat breakfast together.", exampleZh: "我们一起吃早餐。" },
      { word: "go to school", ipa: "/ɡəʊ tə skuːl/", zh: "去上学", emoji: "🎒", example: "I go to school by bus.", exampleZh: "我坐公交车去上学。" },
      { word: "read a book", ipa: "/riːd ə bʊk/", zh: "读书", emoji: "📚", example: "I read a book at night.", exampleZh: "我晚上读书。" },
      { word: "go to bed", ipa: "/ɡəʊ tə bed/", zh: "睡觉", emoji: "🛏️", example: "I go to bed at nine.", exampleZh: "我九点睡觉。" }
    ],
    sentences: [
      { en: "I wake up at seven.", zh: "我七点醒来。" },
      { en: "I brush my teeth.", zh: "我刷牙。" },
      { en: "I go to school by bus.", zh: "我坐公交车去上学。" }
    ],
    practice: [
      { en: "I wake up at seven.", zh: "我七点醒来。", groups: [["i", "wake", "up"], ["seven"]] },
      { en: "I brush my teeth.", zh: "我刷牙。", groups: [["i", "brush", "my", "teeth"]] }
    ],
    builder: { answer: "I eat breakfast.", tokens: ["breakfast.", "I", "eat"] },
    tip: "说自己的日常时，主语用 I，后面的动词用原形：I eat、I read、I go。"
  },
  {
    id: "weather",
    number: 5,
    title: "Weather Magic",
    titleZh: "天气魔法屋",
    eyebrow: "WEATHER & SEASONS",
    description: "观察窗外的天气变化，用 It is… 说出晴天、雨天和彩虹。",
    goal: "能说出 6 个天气词，并描述今天的天气",
    scene: "scene-weather.webp",
    accent: "lavender",
    badge: "天气魔法师",
    audio: "u5-weather.mp3",
    extraAudio: "u5-weather-sentence.mp3",
    words: [
      { word: "sunny", ipa: "/ˈsʌni/", zh: "晴朗的", emoji: "☀️", example: "It is sunny today.", exampleZh: "今天天气晴朗。" },
      { word: "cloudy", ipa: "/ˈklaʊdi/", zh: "多云的", emoji: "☁️", example: "It is cloudy outside.", exampleZh: "外面多云。" },
      { word: "rainy", ipa: "/ˈreɪni/", zh: "下雨的", emoji: "🌧️", example: "It is a rainy day.", exampleZh: "今天是下雨天。" },
      { word: "windy", ipa: "/ˈwɪndi/", zh: "有风的", emoji: "🌬️", example: "I like windy days.", exampleZh: "我喜欢有风的日子。" },
      { word: "snowy", ipa: "/ˈsnəʊi/", zh: "下雪的", emoji: "❄️", example: "Let's play on a snowy day.", exampleZh: "下雪天我们去玩吧。" },
      { word: "rainbow", ipa: "/ˈreɪnbəʊ/", zh: "彩虹", emoji: "🌈", example: "Look at the rainbow!", exampleZh: "看那彩虹！" }
    ],
    sentences: [
      { en: "What's the weather like?", zh: "天气怎么样？" },
      { en: "It is sunny today.", zh: "今天天气晴朗。" },
      { en: "I like windy days.", zh: "我喜欢有风的日子。" }
    ],
    practice: [
      { en: "It is sunny today.", zh: "今天天气晴朗。", groups: [["it", "is", "sunny"], ["today"]] },
      { en: "I like windy days.", zh: "我喜欢有风的日子。", groups: [["i", "like", "windy"], ["days"]] }
    ],
    builder: { answer: "It is sunny today.", tokens: ["today.", "sunny", "is", "It"] },
    tip: "说天气时，可以开头用 It is，再加天气词：It is sunny / rainy / windy。"
  },
  {
    id: "party",
    number: 6,
    title: "Storybook Party",
    titleZh: "故事派对日",
    eyebrow: "CELEBRATE & SHARE",
    description: "带上祝福和礼物，在生日派对中练习祝福、感谢与分享。",
    goal: "能送出生日祝福、表达感谢，并完成 4 轮派对对话",
    scene: "scene-party.webp",
    accent: "pink",
    badge: "派对闪亮星",
    audio: "u6-party.mp3",
    extraAudio: "u6-party-sentence.mp3",
    words: [
      { word: "cake", ipa: "/keɪk/", zh: "蛋糕", emoji: "🎂", example: "Let's eat the birthday cake.", exampleZh: "我们吃生日蛋糕吧。" },
      { word: "balloon", ipa: "/bəˈluːn/", zh: "气球", emoji: "🎈", example: "The red balloon is flying.", exampleZh: "红气球飞起来了。" },
      { word: "gift", ipa: "/ɡɪft/", zh: "礼物", emoji: "🎁", example: "This gift is for you.", exampleZh: "这份礼物送给你。" },
      { word: "candle", ipa: "/ˈkændl/", zh: "蜡烛", emoji: "🕯️", example: "There are eight candles.", exampleZh: "有八根蜡烛。" },
      { word: "party", ipa: "/ˈpɑːti/", zh: "派对", emoji: "🎉", example: "Welcome to my party!", exampleZh: "欢迎来我的派对！" },
      { word: "birthday", ipa: "/ˈbɜːθdeɪ/", zh: "生日", emoji: "🎊", example: "Happy birthday to you!", exampleZh: "祝你生日快乐！" }
    ],
    sentences: [
      { en: "Happy birthday!", zh: "生日快乐！" },
      { en: "This gift is for you.", zh: "这份礼物送给你。" },
      { en: "Thank you! Let's eat cake.", zh: "谢谢你！我们吃蛋糕吧。" }
    ],
    practice: [
      { en: "Happy birthday, Milo!", zh: "生日快乐，米洛！", groups: [["happy", "birthday"], ["milo"]] },
      { en: "Thank you! Let's eat cake.", zh: "谢谢你！我们吃蛋糕吧。", groups: [["thank", "you"], ["cake"]] }
    ],
    builder: { answer: "Happy birthday, Milo!", tokens: ["Milo!", "birthday,", "Happy"] },
    tip: "送礼物时说 This gift is for you；收到礼物记得看着对方说 Thank you。"
  }
];

export const phonics = [
  {
    id: "cat",
    letters: ["c", "a", "t"],
    word: "cat",
    emoji: "🐱",
    zh: "小猫",
    sound: "/æ/",
    soundName: "短元音 a",
    audio: "phonics-cat.mp3",
    tip: "嘴巴张大，舌头放平，轻轻读出 /æ/，再把三个音连起来：c-a-t，cat！"
  },
  {
    id: "map",
    letters: ["m", "a", "p"],
    word: "map",
    emoji: "🗺️",
    zh: "地图",
    sound: "/æ/",
    soundName: "短元音 a",
    audio: "phonics-map.mp3",
    tip: "先读出中间的 /æ/，再把首尾的 m 和 p 快速拼上来：m-a-p，map！"
  },
  {
    id: "bed",
    letters: ["b", "e", "d"],
    word: "bed",
    emoji: "🛏️",
    zh: "小床",
    sound: "/e/",
    soundName: "短元音 e",
    audio: "phonics-bed.mp3",
    tip: "嘴角向两边轻轻展开，读短短的 /e/：b-e-d，bed！"
  },
  {
    id: "sun",
    letters: ["s", "u", "n"],
    word: "sun",
    emoji: "☀️",
    zh: "太阳",
    sound: "/ʌ/",
    soundName: "短元音 u",
    audio: "phonics-sun.mp3",
    tip: "嘴巴放松微张，读短短的 /ʌ/：s-u-n，sun！"
  },
  {
    id: "fish",
    letters: ["f", "i", "sh"],
    word: "fish",
    emoji: "🐟",
    zh: "小鱼",
    sound: "/ʃ/",
    soundName: "字母组合 sh",
    audio: "phonics-fish.mp3",
    tip: "sh 是两个字母做搭档，一起发 /ʃ/。把手指放在嘴边，轻轻说：sh… f-i-sh，fish！"
  }
];

export const dialogues = [
  {
    id: "greeting",
    title: "Milo 的新朋友",
    titleZh: "初次见面",
    subtitle: "Hello Island · 4 轮对话",
    scene: "scene-hello.webp",
    accent: "coral",
    xp: 30,
    badge: "勇敢打招呼",
    intro: "在阳光花园门口认识新朋友。先听 Milo 说，再大声回答他。",
    turns: [
      {
        audio: "d-greet-1.mp3",
        milo: "Good morning! I'm Milo. What's your name?",
        zh: "早上好！我是米洛。你叫什么名字？",
        prompt: "试试回答：My name is …",
        sample: "My name is Lily.",
        groups: [["my", "name"], ["i'm", "lily"], ["i", "am", "lily"], ["lily"]],
        options: [
          { text: "My name is Lily.", correct: true },
          { text: "I am eight.", correct: false, hint: "这句话是在说年龄哦。回答名字可以试试 My name is…" },
          { text: "I like apples.", correct: false, hint: "这是说喜欢的水果。Milo 想知道你的名字，试试 My name is…" }
        ]
      },
      {
        audio: "d-greet-2.mp3",
        milo: "Nice to meet you! How are you today?",
        zh: "很高兴认识你！你今天怎么样？",
        prompt: "试着回答：I'm happy, thank you!",
        sample: "I'm happy, thank you!",
        groups: [["i'm", "happy"], ["i", "am", "happy"], ["happy"], ["i'm", "fine"], ["fine"], ["good"]],
        options: [
          { text: "I'm happy, thank you!", correct: true },
          { text: "It is sunny.", correct: false, hint: "这是天气。Milo 在问你的心情，可以说 I'm happy!" },
          { text: "Goodbye!", correct: false, hint: "Goodbye 是再见。现在可以告诉 Milo 你的心情：I'm happy!" }
        ]
      },
      {
        audio: "d-greet-3.mp3",
        milo: "I'm happy too! Would you like to play with me?",
        zh: "我也很开心！你想和我一起玩吗？",
        prompt: "试着回答：Yes, I'd love to!",
        sample: "Yes, I'd love to!",
        groups: [["yes"], ["sure"], ["love", "to"], ["okay"], ["of", "course"]],
        options: [
          { text: "Yes, I'd love to!", correct: true },
          { text: "No, it is a cat.", correct: false, hint: "这句话和问题对不上哦。想一起玩，可以试试 Yes, I'd love to!" },
          { text: "My name is Lily.", correct: false, hint: "这是介绍名字。Milo 在邀请你玩，可以说 Yes, I'd love to!" }
        ]
      },
      {
        audio: "d-greet-4.mp3",
        milo: "Hooray! Let's be good friends. You did a great job!",
        zh: "太棒啦！我们做好朋友吧。你做得真棒！",
        prompt: "最后说一句：Thank you, Milo!",
        sample: "Thank you, Milo!",
        groups: [["thank"], ["thanks"], ["good", "friend"], ["hooray"]],
        options: [
          { text: "Thank you, Milo!", correct: true },
          { text: "It is a banana.", correct: false, hint: "这句话答非所问哦。收到夸奖，可以笑着说 Thank you, Milo!" },
          { text: "I wake up.", correct: false, hint: "这是日常活动。现在可以回答：Thank you, Milo!" }
        ]
      }
    ]
  },
  {
    id: "picnic",
    title: "阳光野餐会",
    titleZh: "水果与分享",
    subtitle: "Yummy Picnic · 4 轮对话",
    scene: "scene-picnic.webp",
    accent: "yellow",
    xp: 30,
    badge: "野餐分享家",
    intro: "和 Milo、小兔、小松鼠一起野餐。说出你喜欢的水果，再礼貌地表达感谢。",
    turns: [
      {
        audio: "d-picnic-1.mp3",
        milo: "Welcome to my picnic! What fruit do you like?",
        zh: "欢迎来到我的野餐会！你喜欢什么水果？",
        prompt: "试试回答：I like apples.",
        sample: "I like apples.",
        groups: [["apple"], ["banana"], ["orange"], ["grape"], ["mango"], ["watermelon"], ["i", "like"]],
        options: [
          { text: "I like apples.", correct: true },
          { text: "I can see a panda.", correct: false, hint: "这里是水果野餐会哦。试试说 I like apples." },
          { text: "It is rainy.", correct: false, hint: "这是天气。Milo 想知道你喜欢的水果，可以说 I like…" }
        ]
      },
      {
        audio: "d-picnic-2.mp3",
        milo: "Yum! That sounds delicious. Do you want an apple or a banana?",
        zh: "真香！听起来太美味了。你想要苹果还是香蕉？",
        prompt: "选一个并礼貌地说：An apple, please.",
        sample: "An apple, please.",
        groups: [["apple"], ["banana"]],
        options: [
          { text: "An apple, please.", correct: true },
          { text: "I am seven.", correct: false, hint: "这是年龄。Milo 在问苹果还是香蕉，可以说 An apple, please." },
          { text: "Thank you.", correct: false, hint: "Thank you 很礼貌，不过还没选水果哦。试试 An apple, please." }
        ]
      },
      {
        audio: "d-picnic-3.mp3",
        milo: "Great choice! Here you are. What do you say?",
        zh: "选得好！给你。你应该说什么呢？",
        prompt: "接过水果，说一声：Thank you!",
        sample: "Thank you!",
        groups: [["thank"], ["thanks"]],
        options: [
          { text: "Thank you!", correct: true },
          { text: "Good morning!", correct: false, hint: "Good morning 是早上问候。接过东西时，可以礼貌地说 Thank you!" },
          { text: "I wake up.", correct: false, hint: "这句话和场景不搭哦。试试 Thank you!" }
        ]
      },
      {
        audio: "d-picnic-4.mp3",
        milo: "You are welcome! Sharing makes us happy.",
        zh: "不客气！分享让我们都很快乐。",
        prompt: "试着回应：I like sharing with you.",
        sample: "I like sharing with you.",
        groups: [["like", "sharing"], ["share"], ["happy"], ["thank"], ["with", "you"]],
        options: [
          { text: "I like sharing with you.", correct: true },
          { text: "It is cloudy.", correct: false, hint: "这是天气。试试告诉 Milo：I like sharing with you." },
          { text: "My name is Lily.", correct: false, hint: "这是介绍名字。野餐结束前可以说 I like sharing with you." }
        ]
      }
    ]
  },
  {
    id: "zoo",
    title: "动物园探险",
    titleZh: "看见奇妙动物",
    subtitle: "Zoo Adventure · 4 轮对话",
    scene: "scene-zoo.webp",
    accent: "teal",
    xp: 30,
    badge: "小小动物学家",
    intro: "背上望远镜出发！用 I can see… 和颜色、大小词描述你发现的动物。",
    turns: [
      {
        audio: "d-zoo-1.mp3",
        milo: "Look! We are at the zoo. What can you see?",
        zh: "看！我们到动物园啦。你能看到什么？",
        prompt: "试试回答：I can see a panda.",
        sample: "I can see a panda.",
        groups: [["see"], ["panda"], ["elephant"], ["giraffe"], ["monkey"], ["lion"], ["penguin"]],
        options: [
          { text: "I can see a panda.", correct: true },
          { text: "I like cake.", correct: false, hint: "这是喜欢的食物。试试用 I can see… 说一只动物。" },
          { text: "It is sunny.", correct: false, hint: "这是天气。Milo 想知道你看见了什么动物，可以说 I can see a panda." }
        ]
      },
      {
        audio: "d-zoo-2.mp3",
        milo: "Wow, great eyes! What colour is it?",
        zh: "哇，你的眼睛真亮！它是什么颜色的？",
        prompt: "试试回答：It is black and white.",
        sample: "It is black and white.",
        groups: [["black"], ["white"], ["brown"], ["yellow"], ["grey"], ["gray"], ["orange"]],
        options: [
          { text: "It is black and white.", correct: true },
          { text: "It is a pencil.", correct: false, hint: "这是物品名称。Milo 在问颜色，可以说 It is black and white." },
          { text: "I am happy.", correct: false, hint: "这是心情。试试回答颜色：It is black and white." }
        ]
      },
      {
        audio: "d-zoo-3.mp3",
        milo: "Good job! Is it big or small?",
        zh: "做得好！它是大还是小？",
        prompt: "试着回答：It is big.",
        sample: "It is big and cute.",
        groups: [["big"], ["small"], ["cute"], ["tall"], ["little"]],
        options: [
          { text: "It is big and cute.", correct: true },
          { text: "It is Monday.", correct: false, hint: "这是星期。Milo 在问大小，可以说 It is big and cute." },
          { text: "Thank you.", correct: false, hint: "Thank you 很礼貌，不过可以再回答：It is big and cute." }
        ]
      },
      {
        audio: "d-zoo-4.mp3",
        milo: "Fantastic! You are a little zoo explorer!",
        zh: "太棒了！你是一位小小动物园探险家！",
        prompt: "骄傲地说：Thank you! I'm happy.",
        sample: "Thank you! I'm happy.",
        groups: [["thank"], ["happy"], ["love", "zoo"], ["like", "zoo"], ["explorer"]],
        options: [
          { text: "Thank you! I'm happy.", correct: true },
          { text: "I brush my teeth.", correct: false, hint: "这是日常活动。探险完成啦，可以说 Thank you! I'm happy." },
          { text: "Good morning, teacher.", correct: false, hint: "现在是动物园探险哦。试试 Thank you! I'm happy." }
        ]
      }
    ]
  },
  {
    id: "party",
    title: "惊喜生日会",
    titleZh: "祝福与感谢",
    subtitle: "Storybook Party · 4 轮对话",
    scene: "scene-party.webp",
    accent: "pink",
    xp: 40,
    badge: "派对祝福官",
    intro: "今天是 Milo 的八岁生日！送上祝福，聊聊年龄和蛋糕，做最有礼貌的小客人。",
    turns: [
      {
        audio: "d-party-1.mp3",
        milo: "Welcome to my birthday party! What do you want to say to me?",
        zh: "欢迎来到我的生日派对！你想对我说什么？",
        prompt: "送上祝福：Happy birthday, Milo!",
        sample: "Happy birthday, Milo!",
        groups: [["happy", "birthday"], ["birthday"]],
        options: [
          { text: "Happy birthday, Milo!", correct: true },
          { text: "I can see a lion.", correct: false, hint: "这里是生日派对哦。送给 Milo 一句 Happy birthday, Milo!" },
          { text: "It is windy.", correct: false, hint: "这是天气。Milo 在等你的生日祝福，试试 Happy birthday, Milo!" }
        ]
      },
      {
        audio: "d-party-2.mp3",
        milo: "Thank you so much! How old are you?",
        zh: "太感谢你啦！你几岁了？",
        prompt: "试着回答：I'm eight.",
        sample: "I'm eight.",
        groups: [["eight"], ["seven"], ["nine"], ["i'm", "years"], ["i", "am", "years"]],
        options: [
          { text: "I'm eight.", correct: true },
          { text: "It is an apple.", correct: false, hint: "这是水果。Milo 在问年龄，可以说 I'm eight." },
          { text: "I'm happy.", correct: false, hint: "这是心情。年龄可以这样回答：I'm eight." }
        ]
      },
      {
        audio: "d-party-3.mp3",
        milo: "I'm eight! Let's eat cake. Do you like cake?",
        zh: "我八岁啦！我们来吃蛋糕吧。你喜欢蛋糕吗？",
        prompt: "试着回答：Yes, I do!",
        sample: "Yes, I do!",
        groups: [["yes"], ["like", "cake"], ["love", "cake"], ["yummy"]],
        options: [
          { text: "Yes, I do!", correct: true },
          { text: "It is a giraffe.", correct: false, hint: "这是动物。Milo 在问喜不喜欢蛋糕，可以回答 Yes, I do!" },
          { text: "I wake up at seven.", correct: false, hint: "这是作息。试试 Yes, I do!" }
        ]
      },
      {
        audio: "d-party-4.mp3",
        milo: "Yummy! Thank you for coming. You spoke so well!",
        zh: "真好吃！谢谢你来参加派对。你说得真棒！",
        prompt: "礼貌道别：Thank you! Goodbye!",
        sample: "Thank you! Goodbye!",
        groups: [["thank"], ["goodbye"], ["bye"], ["happy"], ["love", "party"]],
        options: [
          { text: "Thank you! Goodbye!", correct: true },
          { text: "I can see a monkey.", correct: false, hint: "派对结束啦，试试礼貌地说 Thank you! Goodbye!" },
          { text: "I am eight.", correct: false, hint: "这是年龄。离开前可以说 Thank you! Goodbye!" }
        ]
      }
    ]
  }
];

export const quickTopics = [
  { id: "animals", label: "动物朋友", emoji: "🐼", prompt: "I like animals! What is your favourite animal?", zh: "动物朋友" },
  { id: "space", label: "太空冒险", emoji: "🚀", prompt: "Let's talk about space! Do you want to be an astronaut?", zh: "太空冒险" },
  { id: "dinosaurs", label: "恐龙世界", emoji: "🦕", prompt: "Dinosaurs are so cool! Which dinosaur do you like?", zh: "恐龙世界" },
  { id: "food", label: "美味食物", emoji: "🍕", prompt: "Yummy! What is your favourite food?", zh: "美味食物" },
  { id: "sports", label: "运动游戏", emoji: "⚽", prompt: "Let's move and play! What sport do you like?", zh: "运动游戏" },
  { id: "story", label: "故事时间", emoji: "📚", prompt: "Story time! What kind of stories do you like?", zh: "故事时间" }
];

export const chatIntents = [
  { test: /\b(hello|hi|hey|good morning|good afternoon|good evening)\b/i, en: "Hello, my friend! I'm so happy to talk with you. What would you like to talk about today?", zh: "你好呀，我的朋友！今天想聊些什么呢？", suggestions: ["Let's talk about animals!", "I like space.", "Tell me a story."] },
  { test: /\b(what'?s your name|who are you|your name)\b/i, en: "My name is Milo! I'm your little English buddy. What's your name?", zh: "我叫米洛，是你的英语小伙伴。你叫什么名字呢？", suggestions: ["My name is Lily.", "I'm eight.", "Nice to meet you!"] },
  { test: /\b(how old are you|your age)\b/i, en: "I'm eight, just like a second grader! How old are you?", zh: "我八岁啦，正好是二年级的年纪！你几岁呢？", suggestions: ["I'm eight.", "I'm seven.", "I'm nine."] },
  { test: /\b(how are you|how do you feel|how are you feeling)\b/i, en: "I'm happy and excited! How are you feeling today?", zh: "我又开心又兴奋！你今天感觉怎么样？", suggestions: ["I'm happy!", "I'm tired.", "I'm excited!"] },
  { test: /\b(sad|unhappy|cry|crying)\b/i, en: "Oh, I'm sorry you feel sad. Take a deep breath. Would you like a hug or a happy story?", zh: "听到你难过，我也有些心疼。深呼吸一下。要一个拥抱还是一个开心的小故事？", suggestions: ["I want a story.", "I feel better now.", "Can I have a hug?"] },
  { test: /\b(tired|sleepy)\b/i, en: "You look tired. Rest is important! After a little rest, we can play again.", zh: "你看起来有点累啦。休息很重要！休息一会儿，我们再一起玩。", suggestions: ["I want to rest.", "I feel sleepy.", "I'm okay now."] },
  { test: /\b(angry|mad|cross)\b/i, en: "It's okay to feel angry. Let's breathe in and out slowly together. Can you tell me what happened?", zh: "生气是可以的。我们一起慢慢吸气、呼气。愿意告诉我发生了什么吗？", suggestions: ["I feel better.", "It is okay.", "Let's take a breath."] },
  { test: /\b(space|moon|star|planet|astronaut|rocket|mars|sun)\b/i, en: "Space is amazing! The moon is bright and the stars are far away. Would you like to be an astronaut?", zh: "太空太神奇了！月亮很亮，星星在很远的地方。你想当宇航员吗？", suggestions: ["Yes, I want to be an astronaut!", "The moon is bright.", "I like stars."] },
  { test: /\b(dinosaur|dino|t-?rex|trex|fossil)\b/i, en: "Dinosaurs are cool! T-rex had big teeth and strong legs. Which dinosaur do you like?", zh: "恐龙太酷了！霸王龙有尖尖的大牙齿和强壮的腿。你喜欢哪种恐龙？", suggestions: ["I like T-rex.", "Dinosaurs are big.", "I like long-neck dinosaurs."] },
  { test: /\b(panda|elephant|giraffe|monkey|lion|tiger|penguin|animal|dog|cat|rabbit|bunny|bird|fish|dolphin|bear)\b/i, en: "Animals are wonderful friends! I love their funny sounds and happy faces. What is your favourite animal?", zh: "动物是很棒的朋友！它们的声音和表情真可爱。你最喜欢什么动物？", suggestions: ["I like pandas.", "My favourite animal is a dog.", "Cats are cute."] },
  { test: /\b(food|eat|hungry|apple|banana|orange|grape|mango|watermelon|pizza|cake|noodle|rice|egg|milk|bread)\b/i, en: "Yummy! Food gives us energy to play and learn. What is your favourite food?", zh: "真香呀！食物给我们玩耍和学习的能量。你最喜欢什么食物？", suggestions: ["I like pizza.", "I like apples.", "My favourite food is noodles."] },
  { test: /\b(sport|football|soccer|basketball|tennis|run|running|swim|swimming|jump|jumping|bike|cycling)\b/i, en: "I love moving! Running and jumping make us strong and happy. What sport do you like?", zh: "我喜欢运动！跑步和跳跃让我们更强壮、更开心。你喜欢什么运动？", suggestions: ["I like football.", "I can swim.", "Let's run together!"] },
  { test: /\b(draw|drawing|paint|painting|art|colour|color)\b/i, en: "Art is magical! You can draw a rainbow, a rocket, or a happy fox. What do you like to draw?", zh: "画画有魔法！你可以画彩虹、火箭，或者一只开心的小狐狸。你喜欢画什么？", suggestions: ["I like drawing animals.", "I draw a rainbow.", "I like blue."] },
  { test: /\b(book|story|read|reading|fairy tale|fable)\b/i, en: "I love story time! Books can take us to faraway lands. What kind of stories do you like?", zh: "我最爱故事时间！书本会带我们去很远的地方。你喜欢什么故事？", suggestions: ["I like funny stories.", "I like animal stories.", "Let's read a story!"] },
  { test: /\b(music|song|sing|singing|dance|dancing|piano|guitar)\b/i, en: "Music makes our hearts dance! I like singing happy songs. Do you like to sing or dance?", zh: "音乐会让心也跟着跳舞！我喜欢唱快乐的歌。你喜欢唱歌还是跳舞？", suggestions: ["I like singing.", "I like dancing.", "Let's sing a song!"] },
  { test: /\b(weather|sunny|cloudy|rainy|windy|snowy|rainbow|rain|snow|wind)\b/i, en: "Weather magic! Is it sunny, rainy, or windy where you are today?", zh: "天气魔法！你那里今天是晴天、雨天，还是有风呢？", suggestions: ["It is sunny today.", "It is rainy.", "I like windy days."] },
  { test: /\b(school|teacher|class|classroom|homework|english)\b/i, en: "School is full of new things to learn! What is your favourite class?", zh: "学校里有好多新本领可以学！你最喜欢什么课？", suggestions: ["I like English.", "I like art.", "My teacher is kind."] },
  { test: /\b(family|mum|mom|mother|dad|father|sister|brother|grandma|grandpa|baby)\b/i, en: "Family is full of love! My family likes reading together. Who do you like to play with?", zh: "家人之间满满都是爱！我的家人喜欢一起读书。你最喜欢和谁玩？", suggestions: ["I play with my mum.", "I love my family.", "My sister is funny."] },
  { test: /\b(friend|friends|play|playing|game|game)\b/i, en: "Playing with friends is so much fun! What do you like to play together?", zh: "和朋友一起玩太开心啦！你们喜欢一起玩什么？", suggestions: ["We play football.", "I play with Lily.", "Let's play a game!"] },
  { test: /\b(weekend|saturday|sunday|holiday|park|beach|zoo)\b/i, en: "Weekends are for adventures! Where do you like to go on the weekend?", zh: "周末是冒险的好时间！你周末喜欢去哪里？", suggestions: ["I go to the park.", "I go to the zoo.", "I play at home."] },
  { test: /\b(robot|car|train|plane|bus|bike|truck)\b/i, en: "Vroom! Robots and cars are cool. A robot can walk and talk. What can your favourite machine do?", zh: "呜——机器人和小汽车太酷啦！机器人会走也会说话。你最喜欢的机器会做什么？", suggestions: ["A robot can talk.", "I like fast cars.", "The train is long."] },
  { test: /\b(princess|fairy|magic|castle|dragon|superhero)\b/i, en: "Magic and adventures! If you had a superpower, what would you do?", zh: "魔法和冒险！如果你有一种超能力，你会做什么呢？", suggestions: ["I can fly!", "I want to help people.", "I like magic."] },
  { test: /\b(bye|goodbye|see you|good night)\b/i, en: "Goodbye, my friend! You spoke so bravely today. I can't wait to talk with you again!", zh: "再见，我的朋友！你今天说得真勇敢。期待下次再聊！", suggestions: ["Goodbye, Milo!", "See you!", "Thank you!"] }
];

export const badges = [
  { id: "first-hello", title: "Hello 小达人", desc: "第一次向 Milo 大声问好", emoji: "👋", color: "coral" },
  { id: "brave-voice", title: "勇敢小声音", desc: "第一次完成语音跟读", emoji: "🎙️", color: "teal" },
  { id: "phonics-star", title: "拼读小魔法师", desc: "完成 3 次拼读练习", emoji: "✨", color: "lavender" },
  { id: "picnic-pal", title: "野餐分享家", desc: "完成阳光野餐会对话", emoji: "🍉", color: "yellow" },
  { id: "zoo-explorer", title: "动物园探险家", desc: "完成动物园大冒险对话", emoji: "🐼", color: "teal" },
  { id: "party-star", title: "派对闪亮星", desc: "完成惊喜生日会对话", emoji: "🎂", color: "pink" },
  { id: "chatterbox", title: "聊天小达人", desc: "和 Milo 完成第一次自由聊天", emoji: "💬", color: "sky" },
  { id: "builder", title: "句子建筑师", desc: "成功拼出 1 个完整英语句子", emoji: "🧩", color: "coral" },
  { id: "unit-master", title: "主题学习家", desc: "完成任意 1 个主题的全部学习", emoji: "🌟", color: "yellow" }
];

export const dailyMissions = [
  { id: "listen", title: "听一听", desc: "播放任意 1 段英语音频", target: 1, emoji: "🎧" },
  { id: "speak", title: "开口说", desc: "完成 3 次大声跟读或回答", target: 3, emoji: "🎙️" },
  { id: "dialogue", title: "演一演", desc: "完成 1 次情景对话", target: 1, emoji: "🎭" }
];

export const providers = {
  openai: { label: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  deepseek: { label: "DeepSeek", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-chat" },
  qwen: { label: "通义千问", baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1", model: "qwen-plus" },
  moonshot: { label: "Moonshot", baseUrl: "https://api.moonshot.cn/v1", model: "moonshot-v1-8k" },
  custom: { label: "自定义兼容接口", baseUrl: "", model: "" }
};

export const ttsProviders = {
  openai: {
    label: "OpenAI TTS",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini-tts",
    voice: "coral"
  },
  custom: {
    label: "自定义 OpenAI 兼容 TTS",
    baseUrl: "",
    model: "tts-1",
    voice: "alloy"
  }
};

export const ttsVoices = [
  "coral", "alloy", "ash", "ballad", "echo", "fable", "nova", "onyx", "sage", "shimmer", "verse",
  "English_Kind-heartedGirl", "female-shaonv", "female-tianmei"
];

export const sttProviders = {
  openai: {
    label: "OpenAI STT",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini-transcribe",
    language: "en"
  },
  custom: {
    label: "自定义 OpenAI 兼容 STT",
    baseUrl: "",
    model: "whisper-1",
    language: "en"
  }
};

export const sttLanguages = [
  { value: "en", label: "英语（en）" },
  { value: "auto", label: "自动检测" },
  { value: "zh", label: "中文（zh）" }
];

const baseAudioTextMap = {
  "welcome.mp3": "Hi! I'm Milo. Welcome to Milo's English Planet. Take a deep breath. Speak loud and proud. Let's talk, play, and shine!",
  "chat-open.mp3": "Hi! I'm Milo. What would you like to talk about today? Animals, space, food, or anything you like?",
  "reward.mp3": "Wow! You earned a shiny star. I'm so proud of you. Keep speaking, keep shining!",
  "phonics-blend.mp3": "Let's blend the sounds. c-a-t, cat. m-a-p, map. b-e-d, bed. You can do it!",
  "phonics-cat.mp3": "c-a-t, cat.",
  "phonics-map.mp3": "m-a-p, map.",
  "phonics-bed.mp3": "b-e-d, bed.",
  "phonics-sun.mp3": "s-u-n, sun.",
  "phonics-fish.mp3": "f-i-sh, fish.",
  "u1-greet.mp3": "Hello! Hi! Good morning! What's your name? My name is Lily. Nice to meet you.",
  "u1-feelings.mp3": "How are you? I'm happy. I'm excited. I'm okay. How are you today?",
  "u2-fruit.mp3": "apple, banana, orange, grapes, watermelon, mango.",
  "u2-yum.mp3": "I like apples. Yum! Do you like bananas? Yes, I do. No, I don't.",
  "u3-animals.mp3": "elephant, giraffe, monkey, lion, panda, penguin.",
  "u3-see.mp3": "I can see a panda. It is big and cute. What can you see?",
  "u4-routine.mp3": "wake up, brush my teeth, eat breakfast, go to school, read a book, go to bed.",
  "u4-routine-sentence.mp3": "I wake up. I brush my teeth. I eat breakfast. I go to school.",
  "u5-weather.mp3": "sunny, cloudy, rainy, windy, snowy, rainbow.",
  "u5-weather-sentence.mp3": "It is sunny today. It is rainy. I like windy days.",
  "u6-party.mp3": "cake, balloon, gift, candle, party, birthday.",
  "u6-party-sentence.mp3": "Happy birthday! This gift is for you. Thank you! Let's eat cake."
};

export const dailyPhrases = [
  { en: "Speak loud. Shine bright!", zh: "大声说，闪闪发光！", emoji: "🌟" },
  { en: "Mistakes help us grow!", zh: "小错误会让我们长大！", emoji: "🌱" },
  { en: "One brave word at a time.", zh: "一次勇敢说一个词。", emoji: "💪" },
  { en: "Listen, smile, and try again!", zh: "认真听，微微笑，再试一次！", emoji: "😄" },
  { en: "Your voice is a superpower!", zh: "你的声音就是超能力！", emoji: "🎙️" }
];

export const audioTextMap = {
  ...baseAudioTextMap,
  ...Object.fromEntries(
    dialogues.flatMap((dialogue) => dialogue.turns.map((turn) => [turn.audio, turn.milo]))
  )
};
