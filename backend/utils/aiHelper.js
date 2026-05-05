import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

function buildPrompt(input) {
  return `
You are an expert SEO keyword generator.

TASK:
Generate HIGH-INTENT Google search queries from the Title.

INPUT:
${input}

STRICT RULES:
- Generate ONLY 5 to 6 SEO tags.
- Each tag must be a natural human Google search query.
- Use 3–7 words per tag.
- Focus ONLY on Title intent.
- Include brand/location if present.
- Do NOT use the words "buy", "near", or "near me" in any tags.
- NEVER repeat the same phrasing. Every tag must explore a completely different search intent.
- Generate unique, real-world Google search queries that human users actually type.
- Output ONLY valid JSON.

OUTPUT:
{
  "brand": "",
  "field": "",
  "locations": [],
  "tags": []
}
`;
}

function extractJSON(text) {
  try {
    const clean = text.replace(/```json|```/g, "").trim();
    const first = clean.indexOf("{");
    const last = clean.lastIndexOf("}");
    if (first === -1 || last === -1) return null;
    return JSON.parse(clean.slice(first, last + 1));
  } catch {
    return null;
  }
}

function cleanTags(tags = []) {
  return [...new Set(tags)]
    .map(t => t.toLowerCase().trim())
    .filter(t => t.length >= 3 && t.length < 80);
}

function fallback(input) {
  const words = input.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ");
  const ignore = ["we","are","the","in","and","our","for","to","with"];

  const knownCities = ["delhi","noida","gurgaon","mumbai","pune","bangalore","hyderabad","chennai","kolkata","ahmedabad","jaipur"];

  let detectedLocs = [];
  let mainWords = [];

  words.forEach(w => {
    if (knownCities.includes(w)) detectedLocs.push(w);
    else if (w.length > 2 && !ignore.includes(w)) mainWords.push(w);
  });

  const core = mainWords.slice(0, 3).join(" ") || "best service";
  const loc = detectedLocs[0];

  let results = [
    `best ${core}`,
    `affordable ${core} options`,
    `top rated ${core}`,
    `expert ${core} services`,
    `hire ${core} professional`,
    `find ${core} online`
  ];

  if (loc) {
    results = [
      `best ${core} in ${loc}`,
      `affordable ${core} ${loc}`,
      `top rated ${core} ${loc}`,
      `expert ${core} in ${loc}`,
      `hire ${core} ${loc}`,
      `find ${core} ${loc}`
    ];
  }

  return results.map(r => r.replace(/\s+/g, " ").trim());
}

export async function generateSEOKeywords(title = "", description = "", businessName = "") {
  const input = `Title: ${title}\nDescription: ${description}\nBusiness Name: ${businessName}`;
  const fallbackInput = `${title} ${businessName}`.toLowerCase().trim() || "best service";

  try {
    if (!process.env.GEMINI_API_KEY) {
      return {
        brand: "",
        field: "",
        locations: [],
        tags: fallback(fallbackInput).slice(0, 6)
      };
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash-latest",
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json"
      }
    });

    const res = await model.generateContent(buildPrompt(input));
    const data = extractJSON(res.response.text());

    let aiTags = data?.tags ? cleanTags(data.tags) : [];
    const fbTags = fallback(fallbackInput);

    // 🔥 HYBRID MERGE (important)
    let finalTags = [...new Set([...aiTags, ...fbTags])].slice(0, 6);

    return {
      brand: data?.brand || "",
      field: data?.field || "",
      locations: Array.isArray(data?.locations) ? data.locations : [],
      tags: finalTags
    };

  } catch {
    return {
      brand: "",
      field: "",
      locations: [],
      tags: fallback(fallbackInput).slice(0, 6)
    };
  }
}