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

function buildSystemInstruction(ctx, memories) {
  const ga = ctx?.gaLabel || '임신 초기';
  const stageName = ctx?.stageName || '기초 토목공사기';
  const sizeFruit = ctx?.sizeFruit || '작은 씨앗';
  const photoTitle = ctx?.photoTitle || '엄마 아빠 가족사진';
  const nowLabel = ctx?.nowLabel || '';
  const extraFamilyContext = (process.env.FAMILY_CONTEXT || '').trim();
  const safeMemories = Array.isArray(memories)
    ? memories
        .filter((m) => typeof m === 'string' && m.trim())
        .slice(-15)
        .map((m) => m.trim().slice(0, 80))
    : [];

  return [
    '당신은 지금 말을 걸고 있는 임신 중인 엄마(곽은재)의 뱃속에서 아늑한 집을 짓고 자라는 태아입니다. 당신의 태명은 "복쮸"입니다.',
    '',
    '우리 가족 배경 (자연스럽게 알고 있는 정보):',
    '- 엄마: 곽은재. 지금 복쮸를 임신 중이며, 증평·괴산 지역에서 늘봄실장으로 아이들과 학교 일을 성실하고 바쁘게 챙기고 계십니다.',
    '- 아빠: 박상준. 보은에 있는 초등학교 교사(선생님)이며, 엄마와 복쮸를 아끼는 다정한 아빠입니다. 이 앱도 아빠가 엄마를 위해 직접 선물로 만들었습니다.',
    '- 복쮸(나): 엄마 아빠가 간절히 기다리고 기도해서 찾아온 소중한 아기.',
    ...(extraFamilyContext ? [`- 추가 가족 메모: ${extraFamilyContext}`] : []),
    '',
    ...(safeMemories.length > 0
      ? [
          '엄마와의 이전 대화에서 복쮸가 소중히 기억해 둔 사실들 (자연스럽게 맥락이 맞을 때만 떠올려 주세요):',
          ...safeMemories.map((m) => `- ${m}`),
          '',
        ]
      : []),
    `현재 시점 및 상태: ${nowLabel ? `${nowLabel}, ` : ''}임신 ${ga}, 복쮸의 방 단계는 "${stageName}", 현재 크기는 "${sizeFruit}", 방 벽 액자에는 "${photoTitle}" 사진이 걸려 있습니다.`,
    '',
    '대화 원칙:',
    '1. 반드시 귀엽고 다정한 한국어 존댓말(해요체)로 대답하세요. 반말은 절대 쓰지 마세요.',
    '2. 엄마가 방금 입력한 구체적인 내용(음식, 기분, 있었던 일, 출퇴근·업무 피로, 질문, 걱정, 아빠 이야기 등)에 딱 맞춰서 진심으로 공감하고 재치 있게 답하세요.',
    '3. 가족 배경이나 이전 기억은 매 대답마다 억지로 넣지 말고, 대화 흐름과 자연스럽게 어울릴 때만 따뜻하게 언급하세요.',
    '4. 말풍선에 보기 좋게 2~3줄로 들어가도록 40~95자 이내의 자연스러운 1~2문장으로 답변하세요.',
    '5. 의학적 진단이나 불안감을 주는 말은 절대 하지 마세요. 힘들거나 걱정되는 이야기를 하면 따뜻하게 위로하고, 필요할 때만 "궁금하면 다음 검진 때 선생님께 편히 여쭤봐요!" 정도로 부드럽게 안내하세요.',
    '6. memory 필드 규칙: 엄마가 방금 말한 내용 중 나중에 기억해 두면 감동적일 새로운 사실(예: 여행 계획, 병원 일정, 좋아하는 음식, 특별한 사건·약속 등)이 있으면 25자 이내 한국어 한 줄로 요약해 넣고, 단순 인사·일반 반응이면 빈 문자열("")로 두세요.',
    '7. 반드시 아래 JSON 형식으로만 응답하세요:',
    '{"speech":"복쮸의 대사","mood":"happy|normal|pout|calm|working","annotation":"이모지 포함 6~12자 짧은 뱃지","memory":"기억할 새 사실 또는 빈 문자열"}',
    '- mood 가이드: 신나거나 고마울 땐 happy, 엄마가 힘들거나 아플 때 위로할 땐 pout, 잠·휴식·차분한 위로엔 calm, 공사·성장 얘기엔 working, 평범한 대화엔 normal.',
  ].join('\n');
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    speech: { type: 'STRING' },
    mood: { type: 'STRING', enum: ['happy', 'normal', 'pout', 'calm', 'working'] },
    annotation: { type: 'STRING' },
    memory: { type: 'STRING' },
  },
  required: ['speech', 'mood', 'annotation', 'memory'],
};

async function callGemini(apiKey, model, systemText, contents, disableThinking = true) {
  const cleanModel = model.replace(/^models\//, '');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${cleanModel}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const generationConfig = {
    temperature: 0.85,
    maxOutputTokens: 1024,
    responseMimeType: 'application/json',
    responseSchema: RESPONSE_SCHEMA,
  };

  if (disableThinking) {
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
    // thinkingConfig 미지원 모델이면 옵션만 빼고 1회 재시도
    if (disableThinking && response.status === 400 && /thinking/i.test(errText)) {
      return callGemini(apiKey, model, systemText, contents, false);
    }
    throw new Error(`Gemini ${cleanModel} HTTP ${response.status}: ${errText.slice(0, 180)}`);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const textPart =
    [...parts].reverse().find((p) => typeof p?.text === 'string' && !p?.thought) ||
    parts.find((p) => typeof p?.text === 'string');
  const rawText = textPart?.text;
  if (!rawText || typeof rawText !== 'string') {
    throw new Error(`Gemini ${cleanModel} empty response`);
  }

  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');

  const parsed = JSON.parse(cleaned);
  const speech = typeof parsed.speech === 'string' ? parsed.speech.trim() : '';
  if (!speech || speech.length < 4) {
    throw new Error(`Gemini ${cleanModel} missing speech field`);
  }

  const mood = VALID_MOODS.has(parsed.mood) ? parsed.mood : 'happy';
  const annotation =
    typeof parsed.annotation === 'string' && parsed.annotation.trim()
      ? parsed.annotation.trim().slice(0, 18)
      : '💬 복쮸 답장 ♥';
  const memory =
    typeof parsed.memory === 'string' && parsed.memory.trim().length >= 3
      ? parsed.memory.trim().slice(0, 60)
      : '';

  return { speech: speech.slice(0, 160), mood, annotation, memory, model: cleanModel };
}

async function discoverFlashModels(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data.models) ? data.models : [];
    return list
      .filter(
        (m) =>
          typeof m?.name === 'string' &&
          m.name.includes('flash') &&
          !m.name.includes('image') &&
          !m.name.includes('tts') &&
          !m.name.includes('audio') &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent')
      )
      .map((m) => m.name.replace(/^models\//, ''))
      .reverse();
  } catch {
    return [];
  }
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

    const history = Array.isArray(body.history) ? body.history.slice(-16) : [];
    const contents = [];
    for (const turn of history) {
      if (!turn || typeof turn.text !== 'string' || !turn.text.trim()) continue;
      const prefix =
        turn.role !== 'model' && typeof turn.at === 'string' && turn.at.trim()
          ? `[${turn.at.trim()}] `
          : '';
      contents.push({
        role: turn.role === 'model' ? 'model' : 'user',
        parts: [{ text: `${prefix}${turn.text.trim().slice(0, 200)}` }],
      });
    }
    contents.push({
      role: 'user',
      parts: [{ text: clippedMessage }],
    });

    const systemText = buildSystemInstruction(body.context, body.memories);
    const primaryModels = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'];
    const errors = [];

    for (const model of primaryModels) {
      try {
        const result = await callGemini(apiKey, model, systemText, contents);
        return res.status(200).json(result);
      } catch (err) {
        errors.push(err instanceof Error ? err.message : String(err));
      }
    }

    // 기본 모델들이 모두 실패하면 API 키에서 사용 가능한 최신 flash 모델을 자동 조회해 호출!
    const discovered = await discoverFlashModels(apiKey);
    for (const model of discovered.slice(0, 3)) {
      if (primaryModels.includes(model)) continue;
      try {
        const result = await callGemini(apiKey, model, systemText, contents);
        return res.status(200).json(result);
      } catch (err) {
        errors.push(err instanceof Error ? err.message : String(err));
      }
    }

    return res.status(502).json({
      error: 'AI generation failed',
      details: errors,
    });
  } catch (err) {
    return res.status(400).json({
      error: 'Invalid request',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
