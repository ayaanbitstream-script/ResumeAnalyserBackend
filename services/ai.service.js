import axios from "axios";

// ─── Deterministic scoring rubric ────────────────────────────────────────────
// Defined outside the prompt so it never changes between calls.
const SCORING_RUBRIC = `
Score the resume from 1-10 using ONLY this fixed rubric (add points for each):

CONTACT & BASICS (max 1.5 pts):
  +0.5  Has email address
  +0.5  Has phone number
  +0.5  Has LinkedIn or GitHub or portfolio URL

WORK EXPERIENCE (max 3.0 pts):
  +1.0  Has at least one job/internship listed
  +1.0  Each role has measurable achievements (numbers, %, $, users)
  +0.5  Uses strong action verbs (Led, Built, Improved, Reduced, etc.)
  +0.5  More than 2 years of relevant experience OR 2+ internships

SKILLS SECTION (max 2.0 pts):
  +1.0  Has a dedicated skills/technologies section
  +0.5  Lists 5+ relevant technical skills
  +0.5  Skills match the apparent job domain (e.g., SWE skills for a dev resume)

EDUCATION (max 1.0 pt):
  +0.5  Degree mentioned with institution name
  +0.5  Graduation year or GPA present

PROJECTS (max 1.5 pts):
  +0.5  At least one project listed
  +0.5  Project descriptions mention tech stack used
  +0.5  Project has a measurable outcome or live link

FORMAT & CLARITY (max 1.0 pt):
  +0.5  Resume appears concise (no obvious walls of text)
  +0.5  No obvious spelling/grammar errors visible in the text

Add up the points earned and set that as the score (round to one decimal place).
DO NOT use your general impression. ONLY use the rubric above.
`;

export const analyzeWithAI = async (resumeText) => {
  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content:
              "You are an ATS resume analyzer. Always return ONLY valid JSON. No explanation, no markdown, no code fences."
          },
          {
            role: "user",
            content: `${SCORING_RUBRIC}

Analyze the resume below and return ONLY a JSON object in exactly this shape:
{
  "score": <number between 1 and 10, one decimal place>,
  "score_breakdown": {
    "contact": <points earned out of 1.5>,
    "experience": <points earned out of 3.0>,
    "skills": <points earned out of 2.0>,
    "education": <points earned out of 1.0>,
    "projects": <points earned out of 1.5>,
    "format": <points earned out of 1.0>
  },
  "strengths": [<string>, ...],
  "weaknesses": [<string>, ...],
  "suggestions": [<string>, ...],
  "missing_keywords": [<string>, ...]
}

Resume:
${resumeText.substring(0, 3000)}
`
          }
        ],
        temperature: 0,      // ← fully deterministic
        max_tokens: 1000
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    let aiOutput = response.data?.choices?.[0]?.message?.content;

    if (!aiOutput) throw new Error("Empty response from AI");

    // Strip any accidental markdown fences
    aiOutput = aiOutput
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(aiOutput);
    } catch (parseError) {
      console.error("JSON PARSE ERROR — raw output:", aiOutput);
      return {
        score: 5.0,
        score_breakdown: {},
        strengths: [],
        weaknesses: ["AI response could not be parsed"],
        suggestions: ["Please try again"],
        missing_keywords: []
      };
    }

    // ─── Validate & clamp the score ──────────────────────────────────────────
    // Re-derive score from breakdown if present, so the model can't hallucinate
    // a score that doesn't match its own rubric totals.
    const bd = parsed.score_breakdown;
    if (bd && Object.keys(bd).length > 0) {
      const derived = Object.values(bd).reduce((sum, v) => sum + (Number(v) || 0), 0);
      const rounded = Math.round(derived * 10) / 10;
      parsed.score = Math.min(10, Math.max(1, rounded)); // clamp 1-10
    } else {
      // Fallback: just clamp whatever the model returned
      parsed.score = Math.min(10, Math.max(1, Number(parsed.score) || 5));
    }

    return parsed;

  } catch (error) {
    console.error("GROQ ERROR:", error.response?.data || error.message);
    throw new Error(
      `Groq API error: ${error.response?.data?.error?.message || error.message}`
    );
  }
};