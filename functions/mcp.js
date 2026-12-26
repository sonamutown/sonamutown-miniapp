// SonamuTown MCP server (read-only, no authentication)
// Streamable HTTP endpoint: https://sonamutown.com/mcp

const SERVER_INFO = {
  name: "sonamutown",
  title: "SonamuTown 소나무타운",
  version: "1.0.0",
};

const SUPPORTED_PROTOCOLS = [
  "2026-07-28",
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
];

const SITE = "https://sonamutown.com";
const SUPABASE_URL = "https://wgtpxscigblediugqqtq.supabase.co";
// Publishable key already used by the public web app. It only grants the
// public, row-level-security-protected access configured in Supabase.
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_WT9OZ9m8kCTErjpsRI5twg_QVrM0T5a";

const EXPRESSIONS = [
  ["안녕하세요", "Annyeonghaseyo", "Hello", "A greeting for when you meet someone."],
  ["감사합니다", "Gamsahamnida", "Thank you", "A polite way to thank someone."],
  ["반갑습니다", "Bangapseumnida", "Nice to meet you", "Used when meeting someone."],
  ["사랑해요", "Saranghaeyo", "I love you", "A warm expression of love."],
  ["맛있어요", "Masisseoyo", "It's delicious", "Used for tasty food."],
  ["축하해요", "Chukhahaeyo", "Congratulations", "Used to celebrate good news."],
  ["수고하셨어요", "Sugohasyeosseoyo", "Good work / Well done", "Used to acknowledge someone's effort."],
  ["죄송합니다", "Joesonghamnida", "I am sorry", "A polite apology."],
  ["괜찮아요", "Gwaenchanayo", "It is okay", "Used to reassure someone."],
].map(([korean, romanization, english, note], index) => ({
  id: index + 1,
  korean,
  romanization,
  english,
  note,
  listenUrl: `${SITE}/audio/expr${index + 1}.mp3`,
}));

const SHORTS = [
  ["10 Simple Vowels", "기본 모음 10개", "https://youtube.com/shorts/EGLdY5TtX2c"],
  ["11 Double Vowels", "이중 모음 11개", "https://youtube.com/shorts/TZzwFogljsc"],
  ["14 Consonants", "자음 14개", "https://youtube.com/shorts/p4IISEG_E5k"],
  ["7 Batchim Sounds", "받침 소리 7개", "https://youtube.com/shorts/UmtDdIbjz4Q"],
  ["Plain · Aspirated · Tense", "예사소리·거센소리·된소리", "https://youtube.com/shorts/rOwgBVSzDJc"],
  ["Days of the Week", "요일", "https://youtube.com/shorts/kMCAP1Fo_vE"],
  ["Two Number Systems", "두 가지 숫자 체계", "https://youtube.com/shorts/Tt8lUWd2d4s"],
  ["King Sejong the Great", "세종대왕", "https://youtube.com/shorts/G7S0U36DEHQ"],
].map(([title, koreanTitle, url]) => ({ title, koreanTitle, url }));

const LEARNING_STEPS = [
  {
    step: 1,
    title: "First Steps in Hangul",
    koreanTitle: "한글 첫걸음",
    description: "Start with the basic consonants and vowels.",
    url: `${SITE}/#learn`,
  },
  {
    step: 2,
    title: "Basic Words & Greetings",
    koreanTitle: "기본 단어와 인사",
    description: "Learn everyday expressions such as 안녕하세요, 감사합니다, and 사랑해요.",
    url: `${SITE}/#learn`,
  },
  {
    step: 3,
    title: "Everyday Korean Conversation",
    koreanTitle: "일상 한국어 회화",
    description: "Phrases for cafés, restaurants, shopping, and travel.",
    url: `${SITE}/#learn`,
  },
];

const TRAVEL_GUIDES = {
  Seoul: {
    koreanTitle: "서울",
    description: "King Sejong, Cheonggyecheon, Seongsu-dong, Myeongdong, and Starfield Library.",
    places: [
      ["King Sejong", "세종대왕", "https://youtube.com/shorts/G7S0U36DEHQ"],
      ["Cheonggyecheon", "청계천", "https://youtube.com/shorts/s55WktpS5Z4"],
      ["Seongsu-dong", "성수동", "https://youtube.com/shorts/Rv9eL72GSU0"],
      ["Myeongdong", "명동", "https://youtube.com/shorts/OztkTVap7K0"],
      ["Starfield Library", "스타필드 별마당도서관", "https://youtube.com/shorts/AI4QJHHQDSs"],
    ],
  },
  Busan: {
    koreanTitle: "부산",
    description: "Beaches, seafood markets, and colorful hillside villages.",
    places: [["Haeundae", "해운대"], ["Gamcheon", "감천문화마을"], ["Jagalchi", "자갈치시장"]],
  },
  Jeju: {
    koreanTitle: "제주",
    description: "Volcanic island with waterfalls, beaches, and tangerines.",
    places: [["Seongsan", "성산일출봉"], ["Hallasan", "한라산"], ["Udo", "우도"]],
  },
  Food: {
    koreanTitle: "음식",
    description: "Try bibimbap, Korean BBQ, tteokbokki, and cafe desserts.",
    places: [["Bibimbap", "비빔밥"], ["BBQ", "한국식 바비큐"], ["Tteokbokki", "떡볶이"]],
  },
  Culture: {
    koreanTitle: "문화",
    description: "Hanbok, palaces, temples, and traditional markets.",
    places: [["Hanbok", "한복"], ["Palaces", "궁궐"], ["Temples", "사찰"]],
  },
  "Travel Tips": {
    koreanTitle: "여행 팁",
    description: "T-money card, subway apps, and handy Korean phrases.",
    places: [["T-money", "티머니"], ["Subway", "지하철"], ["Phrases", "여행 표현"]],
  },
};

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

function objectSchema(properties = {}, required = []) {
  return {
    type: "object",
    properties,
    required,
    additionalProperties: false,
  };
}

const TOOLS = [
  {
    name: "get_sonamutown_overview",
    title: "Get SonamuTown overview · 소나무타운 소개",
    description:
      "Use when the user asks what SonamuTown is, how to join, or where to learn Korean, travel, or join the community. Returns English and Korean information and official links.",
    inputSchema: objectSchema(),
    outputSchema: objectSchema({
      name: { type: "string" },
      taglineEnglish: { type: "string" },
      taglineKorean: { type: "string" },
      descriptionEnglish: { type: "string" },
      descriptionKorean: { type: "string" },
      links: { type: "object" },
    }),
    annotations: READ_ONLY,
  },
  {
    name: "get_today_korean",
    title: "Get today's Korean · 오늘의 한국어",
    description:
      "Use when the user asks for today's Korean phrase or a daily Korean expression. Optionally accepts a date in YYYY-MM-DD format.",
    inputSchema: objectSchema({
      date: {
        type: "string",
        pattern: "^\\d{4}-\\d{2}-\\d{2}$",
        description: "Optional date in YYYY-MM-DD format. Defaults to today in Asia/Seoul.",
      },
    }),
    outputSchema: objectSchema({
      date: { type: "string" },
      expression: { type: "object" },
      learnUrl: { type: "string" },
    }),
    annotations: READ_ONLY,
  },
  {
    name: "list_korean_expressions",
    title: "List Korean expressions · 한국어 표현 찾기",
    description:
      "Use to list or search SonamuTown's nine essential Korean expressions by Korean, romanization, or English meaning. Includes pronunciation audio links.",
    inputSchema: objectSchema({
      query: {
        type: "string",
        maxLength: 100,
        description: "Optional search text in Korean, romanization, or English.",
      },
    }),
    outputSchema: objectSchema({
      count: { type: "integer" },
      expressions: { type: "array", items: { type: "object" } },
    }),
    annotations: READ_ONLY,
  },
  {
    name: "get_learning_path",
    title: "Get Korean learning path · 한국어 학습 단계",
    description:
      "Use when the user asks how to start learning Korean or wants SonamuTown's beginner learning steps and study Shorts.",
    inputSchema: objectSchema(),
    outputSchema: objectSchema({
      steps: { type: "array", items: { type: "object" } },
      shorts: { type: "array", items: { type: "object" } },
      learnUrl: { type: "string" },
    }),
    annotations: READ_ONLY,
  },
  {
    name: "search_korean_shorts",
    title: "Search Korean Shorts · 한국어 쇼츠 찾기",
    description:
      "Use to find SonamuTown Korean learning Shorts about Hangul, vowels, consonants, batchim, numbers, weekdays, or King Sejong.",
    inputSchema: objectSchema({
      query: {
        type: "string",
        maxLength: 100,
        description: "Optional English or Korean search text. Omit to list all study Shorts.",
      },
    }),
    outputSchema: objectSchema({
      count: { type: "integer" },
      shorts: { type: "array", items: { type: "object" } },
    }),
    annotations: READ_ONLY,
  },
  {
    name: "get_travel_guide",
    title: "Get Korea travel guide · 한국 여행 가이드",
    description:
      "Use when the user asks about SonamuTown travel guides for Seoul, Busan, Jeju, Korean food, culture, or travel tips.",
    inputSchema: objectSchema(
      {
        destination: {
          type: "string",
          enum: Object.keys(TRAVEL_GUIDES),
          description: "Travel guide to return.",
        },
      },
      ["destination"],
    ),
    outputSchema: objectSchema({
      destination: { type: "string" },
      koreanTitle: { type: "string" },
      description: { type: "string" },
      places: { type: "array", items: { type: "object" } },
      travelUrl: { type: "string" },
    }),
    annotations: READ_ONLY,
  },
  {
    name: "search_public_posts",
    title: "Search public SonamuTown posts · 공개 게시글 검색",
    description:
      "Use only when the user asks to search public SonamuTown Community, Travel, Learn, or Q&A posts. Returns public nickname, country, category, date, and post text; never returns email addresses or member profiles.",
    inputSchema: objectSchema({
      query: {
        type: "string",
        minLength: 1,
        maxLength: 100,
        description: "Text to search in public post bodies and nicknames.",
      },
      board: {
        type: "string",
        enum: ["all", "community", "travel", "learn", "qa"],
        default: "all",
        description: "Board to search.",
      },
      limit: {
        type: "integer",
        minimum: 1,
        maximum: 10,
        default: 5,
        description: "Maximum number of posts to return.",
      },
    }, ["query"]),
    outputSchema: objectSchema({
      count: { type: "integer" },
      posts: { type: "array", items: { type: "object" } },
    }),
    annotations: READ_ONLY,
  },
];

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "POST, GET, OPTIONS",
    "access-control-allow-headers":
      "content-type, mcp-session-id, mcp-protocol-version, last-event-id",
    "access-control-expose-headers": "mcp-session-id, mcp-protocol-version",
  };
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...corsHeaders(),
      ...extraHeaders,
    },
  });
}

function rpcResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function rpcError(id, code, message, data) {
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message, ...(data === undefined ? {} : { data }) },
  };
}

function toolResult(data) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    isError: false,
  };
}

function toolError(message) {
  return {
    content: [{ type: "text", text: message }],
    isError: true,
  };
}

function normalize(value) {
  return String(value ?? "").trim().toLowerCase();
}

function seoulDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function searchPublicPosts(args) {
  const query = String(args.query ?? "").trim();
  if (!query || query.length > 100) {
    throw new Error("query must contain 1 to 100 characters.");
  }
  const board = args.board ?? "all";
  if (!["all", "community", "travel", "learn", "qa"].includes(board)) {
    throw new Error("board must be all, community, travel, learn, or qa.");
  }
  const limit = Math.min(10, Math.max(1, Number(args.limit ?? 5) || 5));

  const params = new URLSearchParams({
    select: "nickname,country,body,category,created_at,video_url",
    order: "created_at.desc",
    limit: String(limit),
  });

  // PostgREST or-filter. Escape characters that would change filter syntax.
  const safeQuery = query.replace(/[\\(),.*%"]/g, " ").replace(/\s+/g, " ").trim();
  if (!safeQuery) throw new Error("query must contain searchable text.");
  params.set("or", `(body.ilike.*${safeQuery}*,nickname.ilike.*${safeQuery}*)`);

  if (board === "community") params.set("category", "eq.community");
  if (board === "travel") params.set("category", "eq.country-Travel");
  if (board === "learn") params.set("category", "like.learn*");
  if (board === "qa") params.set("category", "like.*-qa");
  if (board === "all") params.set("category", "not.like.comment-*");

  const response = await fetch(`${SUPABASE_URL}/rest/v1/posts?${params}`, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Public post search is temporarily unavailable (${response.status}).`);
  }

  const rows = await response.json();
  const posts = rows.map((row) => ({
    nickname: row.nickname || "SonamuTown member",
    country: row.country || null,
    category: row.category || "community",
    createdAt: row.created_at,
    text: String(row.body || "")
      .replace(/^\u27aaREPLY:\d+:/, "")
      .slice(0, 1000),
    videoUrl: row.video_url || null,
    boardUrl:
      row.category === "country-Travel"
        ? `${SITE}/#world`
        : row.category?.startsWith("learn")
          ? `${SITE}/#learn`
          : `${SITE}/#community`,
  }));

  return { count: posts.length, posts };
}

async function callTool(name, args = {}) {
  switch (name) {
    case "get_sonamutown_overview":
      return toolResult({
        name: "SonamuTown 소나무타운",
        taglineEnglish: "Free Global Korean Learning Community",
        taglineKorean: "글로벌 무료 한국어 학습 커뮤니티",
        descriptionEnglish:
          "Learn Korean together with people around the world, share culture, and connect with people.",
        descriptionKorean:
          "전 세계 사람들과 함께 한국어를 배우고, 문화를 나누고, 사람들과 연결되는 무료 커뮤니티입니다.",
        links: {
          home: `${SITE}/`,
          korean: `${SITE}/ko/`,
          learn: `${SITE}/#learn`,
          travel: `${SITE}/#world`,
          community: `${SITE}/#community`,
          signUp: `${SITE}/#signup`,
          privacy: `${SITE}/privacy/`,
          terms: `${SITE}/terms/`,
          faq: `${SITE}/faq/`,
        },
      });

    case "get_today_korean": {
      const date = args.date || seoulDate();
      if (!validDate(date)) return toolError("date must be a valid YYYY-MM-DD date.");
      const dayNumber = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
      const expression = EXPRESSIONS[((dayNumber % EXPRESSIONS.length) + EXPRESSIONS.length) % EXPRESSIONS.length];
      return toolResult({ date, expression, learnUrl: `${SITE}/#learn` });
    }

    case "list_korean_expressions": {
      const query = normalize(args.query);
      const expressions = query
        ? EXPRESSIONS.filter((item) =>
            [item.korean, item.romanization, item.english, item.note]
              .some((value) => normalize(value).includes(query)),
          )
        : EXPRESSIONS;
      return toolResult({ count: expressions.length, expressions });
    }

    case "get_learning_path":
      return toolResult({
        steps: LEARNING_STEPS,
        shorts: SHORTS,
        learnUrl: `${SITE}/#learn`,
      });

    case "search_korean_shorts": {
      const query = normalize(args.query);
      const shorts = query
        ? SHORTS.filter((item) =>
            [item.title, item.koreanTitle].some((value) => normalize(value).includes(query)),
          )
        : SHORTS;
      return toolResult({ count: shorts.length, shorts });
    }

    case "get_travel_guide": {
      const guide = TRAVEL_GUIDES[args.destination];
      if (!guide) {
        return toolError(
          `destination must be one of: ${Object.keys(TRAVEL_GUIDES).join(", ")}.`,
        );
      }
      return toolResult({
        destination: args.destination,
        koreanTitle: guide.koreanTitle,
        description: guide.description,
        places: guide.places.map(([name, koreanName, url]) => ({
          name,
          koreanName,
          ...(url ? { url } : {}),
        })),
        travelUrl: `${SITE}/#world`,
      });
    }

    case "search_public_posts":
      return toolResult(await searchPublicPosts(args));

    default:
      return toolError(`Unknown tool: ${name}`);
  }
}

function initializeResult(requestedVersion) {
  const protocolVersion = SUPPORTED_PROTOCOLS.includes(requestedVersion)
    ? requestedVersion
    : "2025-06-18";
  return {
    protocolVersion,
    capabilities: {
      tools: { listChanged: false },
    },
    serverInfo: SERVER_INFO,
    instructions:
      "SonamuTown is a free global Korean learning community. Use these read-only tools for Korean expressions, beginner learning steps, study Shorts, Korea travel guides, and public Community/Travel/Learn/Q&A posts. Answer in the user's language, include Korean text with romanization and English meaning when teaching expressions, and link to sonamutown.com when useful. Never claim to access private member information. / 소나무타운은 글로벌 무료 한국어 학습 커뮤니티입니다. 사용자의 언어로 답하고, 표현을 가르칠 때는 한국어·로마자 발음·영어 뜻을 함께 보여주세요.",
  };
}

async function handleRpc(message) {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return rpcError(null, -32600, "Invalid Request");
  }

  const { id, method, params = {} } = message;
  const isNotification = id === undefined;

  try {
    switch (method) {
      case "initialize":
        return rpcResult(id, initializeResult(params.protocolVersion));
      case "server/discover":
        return rpcResult(id, {
          ...initializeResult(params.protocolVersion || params._meta?.protocolVersion),
          supportedProtocolVersions: SUPPORTED_PROTOCOLS,
        });
      case "notifications/initialized":
      case "notifications/cancelled":
        return null;
      case "ping":
        return rpcResult(id, {});
      case "tools/list":
        return rpcResult(id, { tools: TOOLS });
      case "tools/call": {
        if (!params.name || typeof params.name !== "string") {
          return rpcError(id, -32602, "tools/call requires a tool name.");
        }
        return rpcResult(id, await callTool(params.name, params.arguments || {}));
      }
      case "resources/list":
        return rpcResult(id, { resources: [] });
      case "resources/templates/list":
        return rpcResult(id, { resourceTemplates: [] });
      case "prompts/list":
        return rpcResult(id, { prompts: [] });
      default:
        if (isNotification) return null;
        return rpcError(id, -32601, `Method not found: ${method}`);
    }
  } catch (error) {
    if (isNotification) return null;
    return rpcResult(id, toolError(error instanceof Error ? error.message : String(error)));
  }
}

export async function onRequest(context) {
  const { request } = context;

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  if (request.method === "GET") {
    return jsonResponse(
      {
        name: SERVER_INFO.title,
        description:
          "Read-only MCP server for SonamuTown Korean learning, travel guides, and public community posts.",
        endpoint: `${SITE}/mcp`,
        transport: "Streamable HTTP",
        authentication: "none",
        tools: TOOLS.map((tool) => tool.name),
        website: SITE,
      },
      200,
      { allow: "POST, GET, OPTIONS" },
    );
  }

  if (request.method !== "POST") {
    return jsonResponse(rpcError(null, -32600, "Method not allowed. Use POST."), 405, {
      allow: "POST, GET, OPTIONS",
    });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse(rpcError(null, -32700, "Parse error: request body must be JSON."), 400);
  }

  if (Array.isArray(payload)) {
    const responses = [];
    for (const message of payload) {
      const response = await handleRpc(message);
      if (response) responses.push(response);
    }
    if (!responses.length) {
      return new Response(null, { status: 202, headers: corsHeaders() });
    }
    return jsonResponse(responses);
  }

  const response = await handleRpc(payload);
  if (!response) {
    return new Response(null, { status: 202, headers: corsHeaders() });
  }

  const protocolVersion =
    payload.method === "initialize"
      ? response.result?.protocolVersion
      : request.headers.get("mcp-protocol-version");

  return jsonResponse(response, 200, {
    ...(protocolVersion ? { "mcp-protocol-version": protocolVersion } : {}),
  });
}
