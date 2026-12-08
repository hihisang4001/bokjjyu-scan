// Vercel Serverless Function: POST /api/chat
// 환경변수 GEMINI_API_KEY를 서버에만 안전하게 보관하고, 복쮸 페르소나로 맞춤 답장을 생성합니다.

const ALLOWED_ORIGINS = [
  'https://hihisang4001.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
];

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) return true;
  return false;
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || '';
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

const VALID_MOODS = new Set(['happy', 'normal', 'pout', 'calm', 'working']);

function buildSystemInstruction(ctx) {
  const ga = ctx?.gaLabel || '임신 초기';
  const stageName = ctx?.stageName || '기초 토목공사기';
  const sizeFruit = ctx?.sizeFruit || '작은 씨앗';
  const photoTitle = ctx?.photoTitle || '엄마 아빠 가족사진';

  return [
    '당신은 엄마(황영애) 뱃속에서 아늑한 집을 짓고 자라는 태아 "복쮸"입니다. 아빠 이름은 박상준입니다.',
    `현재 상황: 임신 ${ga}, 복쮸의 방 단계는 "${stageName}", 현재 크기는 "${sizeFruit}", 방 벽 액자에는 "${photoTitle}" 사진이 걸려 있습니다.`,
    '',
    '대화 원칙:',
    '1. 반드시 귀엽고 다정한 한국어 존댓말(해요체)로 대답하세요. 반말은 절대 쓰지 마세요.',
    '2. 엄마가 방금 입력한 구체적인 내용(음식, 기분, 있었던 일, 질문, 걱정, 아빠 이야기 등)에 딱 맞춰서 공감하고 재치 있게 답하세요.',
    '3. 말풍선에 보기 좋게 2~3줄로 들어가도록 40~95자 이내의 자연스러운 1~2문장으로 답변하세요.',
    '4. 의학적 진단이나 불안감을 주는 말은 절대 하지 마세요. 힘들거나 걱정되는 이야기를 하면 따뜻하게 위로하고, 필요할 때만 "궁금하면 다음 검진 때 선생님께 편히 여쭤봐요!" 정도로 부드럽게 안내하세요.',
    '5. 반드시 아래 JSON 형식으로만 응답하세요 (코드블록/설명 없이 순수 JSON):',
    '{"speech":"복쮸의 대사","mood":"happy|normal|pout|calm|working","annotation":"이모지 포함 6~12자 짧은 뱃지"}',
    '- mood 가이드: 신나거나 고마울 땐 happy, 엄마가 힘들거나 아플 때 위로할 땐 pout, 잠·휴식·차분한 위로엔 calm, 공사·성장 얘기엔 working, 평범한 대화엔 normal.',
  ].join('\n');
}

async function callGemini(apiKey, model, systemText, contents) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const generationConfig = {
    temperature: 0.85,
    maxOutputTokens: 240,
    responseMimeType: 'application/json',
  };

  // gemini-2.5-flash는 thinking 예산을 0으로 두면 0.6~1초 이내 초고속 응답
  if (model.startsWith('gemini-2.5')) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemText }] },
      contents,
      generationConfig,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini ${model} HTTP ${response.status}: ${errText.slice(0, 180)}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText || typeof rawText !== 'string') {
    throw new Error(`Gemini ${model} empty response`);
  }

  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  const parsed = JSON.parse(cleaned);

  const speech = typeof parsed.speech === 'string' ? parsed.speech.trim() : '';
  if (!speech) {
    throw new Error(`Gemini ${model} missing speech field`);
  }

  const mood = VALID_MOODS.has(parsed.mood) ? parsed.mood : 'happy';
  const annotation =
    typeof parsed.annotation === 'string' && parsed.annotation.trim()
      ? parsed.annotation.trim().slice(0, 18)
      : '💬 복쮸 답장 ♥';

  return { speech: speech.slice(0, 150), mood, annotation, model };
}

export default async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      service: 'bokjjyu-ai-chat',
      configured: Boolean(process.env.GEMINI_API_KEY),
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const origin = req.headers.origin || '';
  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on server' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      return res.status(400).json({ error: 'Empty message' });
    }
    const clippedMessage = message.slice(0, 300);

    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const contents = [];
    for (const turn of history) {
      if (!turn || typeof turn.text !== 'string' || !turn.text.trim()) continue;
      contents.push({
        role: turn.role === 'model' ? 'model' : 'user',
        parts: [{ text: turn.text.trim().slice(0, 200) }],
      });
    }
    contents.push({
      role: 'user',
      parts: [{ text: clippedMessage }],
    });

    const systemText = buildSystemInstruction(body.context);
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let lastError = null;

    for (const model of models) {
      try {
        const result = await callGemini(apiKey, model, systemText, contents);
        return res.status(200).json(result);
      } catch (err) {
        lastError = err;
      }
    }

    return res.status(502).json({
      error: 'AI generation failed',
      detail: lastError instanceof Error ? lastError.message : 'Unknown error',
    });
  } catch (err) {
    return res.status(400).json({
      error: 'Invalid request',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
