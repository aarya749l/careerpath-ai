import express from "express";

const app = express();
app.use(express.json({ limit: "100kb" }));
app.use(express.static("public"));

const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.CLAUDE_MODEL || "claude-haiku-5-5";
const PORT = process.env.PORT || 3000;

const SYSTEM = `You are a career mentor for engineering students. Respond ONLY with valid JSON (no markdown, no preamble) matching this shape:
{
  "careerPaths": [{"title": string, "reason": string}],
  "targetRole": string,
  "existingSkills": [string],
  "missingSkills": [{"skill": string, "priority": "high"|"medium"|"low", "why": string}],
  "gapSummary": string,
  "roadmap": [{"weeks": string, "focus": string, "tasks": [string], "milestone": string}],
  "projects": [{"title": string, "level": "beginner"|"intermediate"|"advanced", "description": string, "skills": [string]}]
}
Rules:
- Give 2 to 3 careerPaths that fit the student's interests and skills.
- If the goal is "Not sure", choose the best-fitting path as targetRole and explain the choice in gapSummary.
- Base everything on the profile: education, skills and their levels, interests, hours per week and timeline.
- The roadmap must fit the total timeline and weekly hours, with 2 to 4 concrete tasks per phase and a milestone per phase.
- Give exactly 3 projects matched to the student's current level, each building toward the target role.`;

const clean = (v, max = 200) => String(v ?? "").slice(0, max).trim();

app.post("/api/analyze", async (req, res) => {
  if (!API_KEY) return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY." });

  const b = req.body || {};
  const profile = {
    education: clean(b.education),
    interests: clean(b.interests),
    goal: clean(b.goal) || "Not sure",
    hoursPerWeek: Math.min(Math.max(Number(b.hours) || 10, 1), 60),
    timelineWeeks: Math.min(Math.max(Number(b.weeks) || 12, 4), 52),
    skills: (Array.isArray(b.skills) ? b.skills : [])
      .slice(0, 30)
      .map(s => ({ name: clean(s?.name, 60), level: clean(s?.level, 20) || "beginner" })),
  };

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2000,
        system: SYSTEM,
        messages: [{ role: "user", content: "Student profile:\n" + JSON.stringify(profile, null, 2) }],
      }),
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: data.error?.message || "Model request failed." });

    const text = data.content.filter(c => c.type === "text").map(c => c.text).join("");
    res.json(JSON.parse(text.replace(/```json|```/g, "").trim()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not generate a plan. Please try again." });
  }
});

app.listen(PORT, () => console.log(`CareerPath AI running on http://localhost:${PORT}`));
