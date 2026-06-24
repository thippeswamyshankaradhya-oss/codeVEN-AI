import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini Client successfully initialized.");
  } catch (err) {
    console.error("Failed to initialize Gemini Client:", err);
  }
} else {
  console.log("No valid GEMINI_API_KEY found. Running in sandbox simulation mode.");
}

// ---------------------- ENDPOINTS ----------------------

// 1. Predict and Assign Learning Tasks
app.post("/api/predict", async (req, res) => {
  const { studentName, g1, g2, studyTime, absences, failures, subjects } = req.body;

  // Manual fallback logic in case API is not available or errors out
  const calculateResultOffline = () => {
    const avg = (parseFloat(g1 || 0) + parseFloat(g2 || 0)) / 2;
    const abs = parseInt(absences || 0, 10);
    const fail = parseInt(failures || 0, 10);
    
    // Simple mock classification math
    let score = Math.max(10, Math.min(100, Math.round((avg / 20) * 100 - (abs * 1.5) - (fail * 12) + (studyTime * 5))));
    let category: "Good" | "Average" | "Poor" = "Average";

    if (score >= 70) {
      category = "Good";
    } else if (score < 45) {
      category = "Poor";
    }

    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const tasks: string[] = [];

    if (parseFloat(g1) >= 14) strengths.push("Strong start in Midterm 1 score");
    if (parseFloat(g2) >= 14) strengths.push("Strong performance in Midterm 2 score");
    if (abs < 4) strengths.push("Commendable discipline and attendance rate");
    if (studyTime >= 3) strengths.push("Sufficient weekly self-study habits");

    if (strengths.length === 0) strengths.push("Openness to academic counseling", "Eager to improve score metrics");

    if (parseFloat(g1) < 10) weaknesses.push("Sub-optimal comprehension in Midterm 1 topics");
    if (parseFloat(g2) < 10) weaknesses.push("Decline or struggle in Midterm 2 chapters");
    if (abs > 10) weaknesses.push("Severe loss of lecture hours due to absences");
    if (fail > 0) weaknesses.push("Vulnerability carrying over from historical subject failures");
    if (studyTime < 2) weaknesses.push("Extremely low revision and self-directed practice hours");

    if (weaknesses.length === 0) weaknesses.push("Minor room for improvement in time-management during exams");

    if (category === "Good") {
      tasks.push(
        "Enroll as an academic peer mentor to solidify advanced concepts",
        "Participate in high-impact college AIML innovation research labs",
        "Prepare draft topics for competitive graduate level certifications"
      );
    } else if (category === "Average") {
      tasks.push(
        "Solve 3 sets of previous 5 years' question papers for weaker topics",
        "Join group-study peer pools (Mondays/Wednesdays at the library)",
        "Reach out to course professors for clarification on G2 slip-ups"
      );
    } else {
      tasks.push(
        "Schedule mandatory 1-on-1 counselor audit this week",
        "Complete 3 foundation bridge modules for primary revision gaps",
        "Maintain a daily study planner with verified 1-hour strict revision blocks"
      );
    }

    return {
      category,
      score,
      assessment: `Based on a local diagnostic assessment: ${studentName || "The student"} is currently placed in the ${category.toUpperCase()} performance bracket (predicted overall equivalent score: ${score}%). ${
        category === "Good" 
          ? "Excellent retention across primary sessions. High chance of graduation honors. Maintaining current routines is highly recommended."
          : category === "Average"
          ? "Exhibits positive progress with room to boost confidence in critical sections. Strengthening core exercises will lock in an improvement."
          : "Displays key elements of academic risk. Prompt counseling and basic topic revisions must be implemented to reverse this gradient."
      }`,
      tasks,
      weaknesses,
      strengths,
      studyGuide: category === "Good"
        ? "Continue advanced subject tracks. Read research summaries on deep learning architectures, practice optimization functions, and build self-directed case studies."
        : category === "Average"
        ? "Examine previous midterms, highlight where minor errors occurred, practice sample time-constrained tests twice a week, and read supplementary chapter summaries."
        : "Re-examine foundational chapters from scratch. Read simplified notes, avoid advanced material until core formulas are memorized, and complete daily micro-exercises on weak concepts."
    };
  };

  if (!ai) {
    return res.json({
      ...calculateResultOffline(),
      source: "Offline Diagnostic Model"
    });
  }

  try {
    const prompt = `Perform a highly comprehensive Student Academic Performance prediction and prescription for a student with the following metrics:
- Name: ${studentName || "Anonymous"}
- Midterm 1 score (out of 20): ${g1}
- Midterm 2 score (out of 20): ${g2}
- Study Hours Level (1-4): ${studyTime} (1=low, 4=very high)
- Absences (days): ${absences}
- Past course failures: ${failures}
- Core Subjects of Interest: ${subjects || "General Engineering / Science"}

You must analyze this data, categorize their academic outcome profile into exactly "Good", "Average", or "Poor", and return a structured JSON response fitting the required schema. Ensure the assessment is detailed, professional, encouraging, and provides a clear breakdown of specific study guides based on G1, G2, absences, and study hours.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are EduPredict AI, an expert academic success algorithm and professional counselor at a premier technological University. Your role is to analyze student histories, forecast their performance tiers, and prescribe tailored, human-friendly tasks with actionable study guides that the student can immediately implement. Always output correct, valid JSON adhering to the response schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "The predicted performance category. Must be exactly 'Good', 'Average', or 'Poor'."
            },
            score: {
              type: Type.INTEGER,
              description: "A calculated forecast score out of 100 based on academic parameters (attendance, grades, study styles)."
            },
            assessment: {
              type: Type.STRING,
              description: "A thorough, expert counselor-led written evaluation of the student's learning profile."
            },
            tasks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of 3-4 specific, actionable study tasks assigned immediately to this tier."
            },
            weaknesses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key vulnerabilities identified from the scores (e.g. attendance slip, G2 decline, etc.)."
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Academic strengths identified in their records to fuel self-belief."
            },
            studyGuide: {
              type: Type.STRING,
              description: "Short specific syllabus directives on what subject matter to study and how to proceed next."
            }
          },
          required: ["category", "score", "assessment", "tasks", "weaknesses", "strengths", "studyGuide"]
        }
      }
    });

    if (response && response.text) {
      const data = JSON.parse(response.text.trim());
      return res.json({
        ...data,
        source: "EduPredict AI Core"
      });
    } else {
      throw new Error("Empty response from AI");
    }
  } catch (error) {
    console.error("AI Prediction Error:", error);
    return res.json({
      ...calculateResultOffline(),
      source: "Offline Diagnostic Model (AI Encounters Connection Limit)"
    });
  }
});

// 2. Academic Support Chat Router
app.post("/api/chat", async (req, res) => {
  const { message, history, studentProfile } = req.body;

  const getFallbackChatResponse = (msgString: string, category: string) => {
    const msg = msgString.toLowerCase();
    let textOut = "";

    if (msg.includes("schedule") || msg.includes("plan")) {
      textOut = `As your counselor, here is a practical study plan for your **${category || 'Average'}** tier:
- **Day 1-2**: Focus on fundamental formulas for 1 hour. Solve 2 textbook exercises.
- **Day 3**: Review mistakes on the Midterm papers. Check why score discrepancies occurred.
- **Day 4**: Join peer study pools, or solve 1 full-length mock paper under timed pressure.
- **Day 5**: Short review, sync up with your project counselor or advisor. Check off completed items!`;
    } else if (msg.includes("material") || msg.includes("book") || msg.includes("where") || msg.includes("study")) {
      textOut = `Based on your profile, here are the targeted study materials recommended:
1. **For Core Concepts:** Read 'Foundations of Science & Computation' Chapters 1 through 5.
2. **For Practicals:** Leverage the department's Online Problem Repository. Focus on Level 1 (if starting fresh) or Level 2 (for scoring optimization).
3. **Weekly Active Recalls:** Read flashcards, summary checklists, and try teaching the material to a classmate.`;
    } else if (msg.includes("attendance") || msg.includes("absence")) {
      textOut = `Absences are highly critical. Every missed lecture cuts off context:
- Attend the rest of the term's lectures.
- Set a peer reminder system to ensure you wake up/arrive on time.
- Request lecture slide notes in advance so you do not fall behind.`;
    } else {
      textOut = `Hello! As your academic success advisor, I see you are predicted as **${category || 'Average'}**. 
What would you like assistance with today?
- Ask me for a **"personalized study plan"**
- Ask me for **"study resources and textbooks"**
- Ask **"how to fix my low attendance gaps"** or address test anxiety. 
How can I support you?`;
    }

    return {
      text: textOut,
      source: "Offline Chat Advisor"
    };
  };

  if (!ai) {
    return res.json(getFallbackChatResponse(message, studentProfile?.category));
  }

  try {
    // Reconstruct prompt with current context
    const profileSummary = `Student Information:
- Predicted Category: ${studentProfile?.category || "Average"}
- Predicted Score: ${studentProfile?.score || "80"}%
- Midterm 1: ${studentProfile?.g1 || "N/A"}/20
- Midterm 2: ${studentProfile?.g2 || "N/A"}/20
- Study level: ${studentProfile?.studyTime || "N/A"}
- Absences: ${studentProfile?.absences || "0"}
- Subjects of interest: ${studentProfile?.subjects || "General Engineering"}`;

    const formattedHistory = (history || []).map((h: any) => {
      return `${h.role === "user" ? "User" : "EduPredict AI"}: ${h.text}`;
    }).join("\n");

    const prompt = `System Instruction: You are EduPredict AI, an expert academic success planner and professional advisor at a top university. You are talking directly with a student who wants guidance.
${profileSummary}

Past conversation context:
${formattedHistory}

Current question: "${message}"

Respond naturally, concisely, and with tremendous academic practical wisdom. Offer structured bullet points and practical encouragement. Keep the response under 180 words.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    if (response && response.text) {
      return res.json({
        text: response.text,
        source: "EduPredict AI Chatbot"
      });
    } else {
      throw new Error("No response string from model");
    }
  } catch (error) {
    console.error("AI Chat Error:", error);
    return res.json(getFallbackChatResponse(message, studentProfile?.category));
  }
});

// ---------------------- VITE MIDDLEWARE CONFIG ----------------------

if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
