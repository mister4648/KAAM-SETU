import { GoogleGenAI } from "@google/genai";
import { CITIES, TRADES, getTradeMeta } from "@/lib/constants";

export interface MatchableWorker {
  id: string;
  publicCode: string;
  name: string;
  trade: string;
  experienceYears: number;
  city: string;
  area: string;
  dailyRateMin: number;
  dailyRateMax: number;
  bio: string;
  skills: string;
  languages: string;
  isAvailable: boolean;
  credentialStatus: string;
  trustScore: number;
  avgRating: number;
  completedJobsCount: number;
  isDemo: boolean;
}

export interface AiMatchResult {
  intent: {
    tradeNeeded: string | null;
    cityHint: string | null;
    urgency: "URGENT" | "NORMAL";
    summary: string;
  };
  matches: Array<MatchableWorker & { matchScore: number; matchReason: string }>;
  engine: "gemini" | "local-nlp";
}

const TRADE_KEYWORDS: Record<string, string[]> = {
  ELECTRICIAN: [
    "electric", "electrician", "wire", "wiring", "mcb", "switch", "fan", "light",
    "inverter", "short circuit", "bijli", "current", "socket", "geyser", "earthing",
    "breaker", "ev charger", "tripping",
  ],
  PLUMBER: [
    "plumb", "plumber", "pipe", "leak", "leaking", "tap", "sink", "bathroom",
    "toilet", "flush", "tank", "motor", "drain", "nal", "paani", "pani", "seepage",
    "cpvc", "geyser pipe",
  ],
  CARPENTER: [
    "carpent", "carpenter", "wood", "door", "hinge", "lock", "wardrobe", "almari",
    "almirah", "cabinet", "kitchen", "furniture", "plywood", "darwaza", "bed", "table",
    "cupboard",
  ],
  PAINTER: [
    "paint", "painter", "putty", "wall", "damp", "waterproof", "emulsion", "rang",
    "whitewash", "ceiling", "polish", "repaint", "room paint",
  ],
  MASON: [
    "mason", "tile", "tiles", "granite", "marble", "brick", "plaster", "cement",
    "floor", "grout", "mistri", "rajmistri", "wall crack", "remodel",
  ],
  AC_TECHNICIAN: [
    "ac", "air conditioner", "split ac", "window ac", "cooling", "gas refill",
    "compressor", "pcb", "hvac", "ac service",
  ],
  WELDER: [
    "weld", "welder", "gate", "grill", "iron", "steel", "railing", "fabrication",
  ],
};

function detectLocalIntent(query: string) {
  const q = query.toLowerCase();

  let bestTrade: string | null = null;
  let bestHits = 0;
  for (const [trade, keywords] of Object.entries(TRADE_KEYWORDS)) {
    const hits = keywords.reduce((acc, kw) => (q.includes(kw) ? acc + 1 : acc), 0);
    if (hits > bestHits) {
      bestHits = hits;
      bestTrade = trade;
    }
  }

  let cityHint: string | null = null;
  for (const city of CITIES) {
    if (q.includes(city.toLowerCase())) {
      cityHint = city;
      break;
    }
  }
  if (!cityHint) {
    if (q.includes("bangalore") || q.includes("indiranagar") || q.includes("koramangala")) {
      cityHint = "Bengaluru";
    } else if (q.includes("noida") || q.includes("gurgaon") || q.includes("dwarka") || q.includes("delhi")) {
      cityHint = "Delhi NCR";
    } else if (q.includes("kothrud") || q.includes("baner")) {
      cityHint = "Pune";
    } else if (q.includes("madhapur")) {
      cityHint = "Hyderabad";
    }
  }

  const urgency: "URGENT" | "NORMAL" =
    /\b(urgent|today|now|immediately|emergency|asap|turant|abhi|jaldi)\b/i.test(q)
      ? "URGENT"
      : "NORMAL";

  const tradeLabel = bestTrade ? getTradeMeta(bestTrade).label : "Skilled Worker";
  const summary = cityHint
    ? `${urgency === "URGENT" ? "Urgent " : ""}${tradeLabel} needed in ${cityHint}`
    : `${urgency === "URGENT" ? "Urgent " : ""}${tradeLabel} request`;

  return { tradeNeeded: bestTrade, cityHint, urgency, summary };
}

export async function matchWorkersWithAI(
  query: string,
  workers: MatchableWorker[]
): Promise<AiMatchResult> {
  const cleanQuery = query.trim();
  let intent = detectLocalIntent(cleanQuery);
  let engine: "gemini" | "local-nlp" = "local-nlp";

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const tradeOptions = TRADES.map((t) => t.value).join(", ");
      const prompt = `You are a job-matching assistant for India's skilled workforce platform KAAM-SETU.
Analyze this customer request (may be English or Hinglish): "${cleanQuery}"
Return ONLY valid JSON with keys:
- "tradeNeeded": one of [${tradeOptions}] or null if unclear
- "cityHint": Indian city name (e.g. "Bengaluru", "Pune", "Delhi NCR", "Hyderabad", "Jaipur", "Mumbai") or null
- "urgency": "URGENT" or "NORMAL"
- "summary": concise 6-12 word job title in English`;

      const res = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });

      const text = res.text?.trim();
      if (text) {
        const parsed = JSON.parse(text);
        const validTrade = TRADES.some((t) => t.value === parsed.tradeNeeded)
          ? parsed.tradeNeeded
          : intent.tradeNeeded;
        intent = {
          tradeNeeded: validTrade,
          cityHint: typeof parsed.cityHint === "string" && parsed.cityHint ? parsed.cityHint : intent.cityHint,
          urgency: parsed.urgency === "URGENT" ? "URGENT" : intent.urgency,
          summary: typeof parsed.summary === "string" && parsed.summary ? parsed.summary : intent.summary,
        };
        engine = "gemini";
      }
    } catch (err) {
      console.warn("Gemini match fallback triggered:", err);
    }
  }

  const queryTokens = cleanQuery
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  const scored = workers.map((w) => {
    let score = 0;
    const reasons: string[] = [];

    if (intent.tradeNeeded && w.trade === intent.tradeNeeded) {
      score += 45;
      reasons.push(`Matches ${getTradeMeta(w.trade).label} trade`);
    }

    if (intent.cityHint && w.city.toLowerCase() === intent.cityHint.toLowerCase()) {
      score += 22;
      reasons.push(`Based in ${w.city}`);
    }

    const haystack = `${w.area} ${w.city} ${w.skills} ${w.bio}`.toLowerCase();
    const tokenHits = queryTokens.filter((t) => haystack.includes(t));
    if (tokenHits.length > 0) {
      score += Math.min(tokenHits.length * 6, 18);
      reasons.push(`Skill/area overlap (${tokenHits.slice(0, 2).join(", ")})`);
    }

    if (w.isAvailable) {
      score += intent.urgency === "URGENT" ? 15 : 8;
      reasons.push("Available now");
    } else {
      score -= 10;
    }

    score += Math.round(w.trustScore * 0.12);
    if (w.avgRating >= 4.5) {
      reasons.push(`${w.avgRating.toFixed(1)}★ rated`);
    }

    return {
      ...w,
      matchScore: Math.max(0, Math.min(99, score)),
      matchReason:
        reasons.length > 0
          ? reasons.slice(0, 3).join(" · ")
          : "Relevant skilled professional on KAAM-SETU",
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore || b.trustScore - a.trustScore);

  const filtered = intent.tradeNeeded
    ? scored.filter((w) => w.matchScore >= 35).slice(0, 4)
    : scored.slice(0, 4);

  return {
    intent,
    matches: filtered.length > 0 ? filtered : scored.slice(0, 3),
    engine,
  };
}

export async function generateWorkerBioWithAI(input: {
  name: string;
  trade: string;
  experienceYears: number;
  city: string;
  area: string;
  roughNotes: string;
  languages: string;
}) {
  const tradeMeta = getTradeMeta(input.trade);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Create a dignified, clear 2-sentence professional bio for an Indian skilled worker on KAAM-SETU.
Worker details:
Name: ${input.name}
Trade: ${tradeMeta.label}
Experience: ${input.experienceYears} years
Location: ${input.area}, ${input.city}
Languages: ${input.languages}
Worker's rough notes (may be English/Hinglish): "${input.roughNotes}"

Return ONLY valid JSON:
{
  "bio": "2 concise, trustworthy sentences in clear English",
  "skills": "4 to 5 comma-separated practical skills",
  "dailyRateMin": number (realistic INR daily rate e.g. 600-900),
  "dailyRateMax": number (realistic INR daily rate e.g. 950-1400)
}`;

      const res = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });

      const text = res.text?.trim();
      if (text) {
        const parsed = JSON.parse(text);
        if (typeof parsed.bio === "string" && parsed.bio.trim()) {
          return {
            bio: parsed.bio.trim(),
            skills:
              typeof parsed.skills === "string" && parsed.skills.trim()
                ? parsed.skills.trim()
                : `${tradeMeta.label} Services, Diagnostics, Safety Checks, Maintenance`,
            dailyRateMin: Number(parsed.dailyRateMin) || 700,
            dailyRateMax: Number(parsed.dailyRateMax) || 1100,
            engine: "gemini" as const,
          };
        }
      }
    } catch (err) {
      console.warn("Gemini bio fallback triggered:", err);
    }
  }

  // Deterministic fallback generator
  const notes = input.roughNotes.trim();
  const baseBio = notes
    ? `Dedicated ${tradeMeta.label.toLowerCase()} with ${input.experienceYears} years of hands-on experience serving homes and businesses across ${input.area}, ${input.city}. Experienced in ${notes.replace(/\.$/, "")}, with transparent pricing and clean site handover.`
    : `Reliable ${tradeMeta.label.toLowerCase()} with ${input.experienceYears} years of field experience in ${input.area}, ${input.city}. Focused on punctual service, durable repairs, and clear communication in ${input.languages || "Hindi"}.`;

  const defaultSkillsByTrade: Record<string, string> = {
    ELECTRICIAN: "House Wiring, MCB & RCCB Panel, Inverter Setup, Fault Tracing, Earthing",
    PLUMBER: "Leak Detection, CPVC/UPVC Piping, Bathroom Fittings, Water Motor, Drain Repair",
    CARPENTER: "Door & Lock Fitting, Modular Cabinets, Hinges & Channels, Furniture Repair",
    PAINTER: "Wall Putty, Interior Emulsion, Damp Proofing, Texture Finish, Wood Polish",
    MASON: "Tile & Granite Laying, Plastering, Waterproofing, Brick Masonry, Epoxy Grout",
    AC_TECHNICIAN: "Split AC Servicing, Gas Refill, Copper Piping, PCB Diagnostics",
    WELDER: "Gate & Grill Fabrication, Arc Welding, Steel Railing, Structural Repair",
    GENERAL: "Home Maintenance, Hardware Fitting, Minor Repairs, Preventive Inspection",
  };

  const baseRate = 550 + Math.min(input.experienceYears, 10) * 35;

  return {
    bio: baseBio,
    skills: defaultSkillsByTrade[input.trade] ?? defaultSkillsByTrade.GENERAL,
    dailyRateMin: baseRate,
    dailyRateMax: baseRate + 400,
    engine: "local-nlp" as const,
  };
}
