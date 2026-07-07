import express from "express";
import cors from "cors";
import multer from "multer";
import dotenv from "dotenv";
import fetch from "node-fetch";
import pdfParse from "pdf-parse/lib/pdf-parse.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Store uploaded file in memory (no need to save to disk for this use case)
const upload = multer({ storage: multer.memoryStorage() });

// Health check route - useful to confirm server is running after deploy
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/analyze", upload.single("resume"), async (req, res) => {
  try {
    const jobDescription = req.body.jobDescription;
    const file = req.file;

    if (!file || !jobDescription) {
      return res
        .status(400)
        .json({ error: "Resume file and job description are both required." });
    }

    // Extract text from the uploaded PDF
    const pdfData = await pdfParse(file.buffer);
    const resumeText = pdfData.text;

    if (!resumeText || resumeText.trim().length < 20) {
      return res
        .status(400)
        .json({ error: "Could not extract text from this PDF. Try a different file." });
    }

    // Build the prompt for the LLM - asking explicitly for JSON output
    const prompt = `You are an expert technical recruiter and ATS system.
Compare the following RESUME against the JOB DESCRIPTION.

RESUME:
"""
${resumeText.slice(0, 6000)}
"""

JOB DESCRIPTION:
"""
${jobDescription.slice(0, 3000)}
"""

Respond with ONLY valid JSON in exactly this format, no extra text, no markdown code fences:
{
  "match_score": <number 0-100>,
  "matched_keywords": [<list of skills/keywords found in both>],
  "missing_keywords": [<list of important skills/keywords in the JD but missing from resume>],
  "suggestions": [<3 to 5 short, specific, actionable suggestions to improve the resume for this JD>]
}`;

    const groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3,
        }),
      }
    );

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error("Groq API error:", errText);
      return res.status(502).json({ error: "LLM API request failed. Check your API key and model name." });
    }

    const groqData = await groqResponse.json();
    let rawContent = groqData.choices?.[0]?.message?.content || "";

    // Strip markdown code fences if the model added them anyway
    rawContent = rawContent.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(rawContent);
    } catch (parseErr) {
      console.error("Failed to parse LLM response as JSON:", rawContent);
      return res.status(502).json({ error: "Could not parse analysis result. Please try again." });
    }

    res.json(parsed);
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Something went wrong analyzing the resume." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
