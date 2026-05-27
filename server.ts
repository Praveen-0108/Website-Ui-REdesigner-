import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up larger limits for base64 screenshot uploads
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Initialize Gemini SDK lazily to ensure no crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. Heuristic Evaluation and Redesign API Endpoint
app.post("/api/evaluate", async (req, res) => {
  try {
    const { url, description, screenshot, screenshotType, currentUsabilityIssues, targetVibe } = req.body;

    const ai = getAI();

    // Prepare contents array
    const contents: any[] = [];
    
    let analysisPrompt = "You are an elite, senior UI/UX auditor, Accessibility Specialist, and digital Creative Director.\n";
    analysisPrompt += "Your task is to perform an expert usability heuristic evaluation of an existing website layout and redesign it into a highly optimized, high-fidelity experience.\n\n";
    
    if (url) {
       analysisPrompt += `Website URL: ${url}\n`;
    }
    if (description) {
       analysisPrompt += `Website Description / Current Layout: ${description}\n`;
    }
    if (currentUsabilityIssues) {
       analysisPrompt += `Known Usability Complaints: ${currentUsabilityIssues}\n`;
    }
    if (targetVibe) {
       analysisPrompt += `Target Redesign Direction/Vibe: ${targetVibe}\n`;
    } else {
       analysisPrompt += "Target Redesign Direction: Standard polished contemporary look.\n";
    }

    analysisPrompt += "\nPerform a careful evaluation based on Jakob Nielsen's 10 Usability Heuristics, accessibility, visual hierarchy, alignment, visual noise, card layout, and typography contrast.\n";
    analysisPrompt += "Then, design an overhauled UI style guide, color palette, and a pristine sections-based mockup content structure for the homepage, reflecting a dramatic usability upgrade.\n";
    analysisPrompt += "Select distinct color combinations, typography, and clear visual components.";

    if (screenshot && screenshotType) {
      // Add multimodal screenshot part
      const base64Data = screenshot.replace(/^data:image\/\w+;base64,/, "");
      contents.push({
        inlineData: {
          mimeType: screenshotType,
          data: base64Data,
        },
      });
      analysisPrompt += "\nAnalyze the provided website screenshot. Highlight specific visible visual flaws (e.g., poor contrast, clutter, bad hierarchy, confusing button states) and recommend specific solutions in the mockup structure.";
    }

    contents.push(analysisPrompt);

    // Call Gemini 3.5 Flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: "You are an absolute authority on design systems, CSS tailwind theme structures, and usability engineering. You outputs must strictly be the exact requested JSON payload explaining usability errors and defining a gorgeous new mockup theme and copy.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["heuristicEvaluation", "styleGuide", "redesignedMockup"],
          properties: {
            heuristicEvaluation: {
              type: Type.OBJECT,
              required: ["usabilityScore", "overallSummary", "issues"],
              properties: {
                usabilityScore: {
                  type: Type.INTEGER,
                  description: "Usability rating out of 100 for the current website (lower means more issues to fix).",
                },
                overallSummary: {
                  type: Type.STRING,
                  description: "Elevator summary of the existing usability problems and architectural failure points.",
                },
                issues: {
                  type: Type.ARRAY,
                  description: "Specific usability issues identified.",
                  items: {
                    type: Type.OBJECT,
                    required: ["heuristicName", "severity", "description", "recommendation"],
                    properties: {
                      heuristicName: {
                        type: Type.STRING,
                        description: "The name of the violated design heuristic or principle (e.g. 'Aesthetic and minimalist design', 'Consistency and standards', 'Visibility of system status', 'Color Contrast Violation').",
                      },
                      severity: {
                        type: Type.STRING,
                        description: "How detrimental is this to conversion and access.",
                      },
                      description: {
                        type: Type.STRING,
                        description: "Detailed critique of what is wrong on the website.",
                      },
                      recommendation: {
                        type: Type.STRING,
                        description: "How we fixed or addressed this in our new high-fidelity style guide/mockup.",
                      },
                    },
                  },
                },
              },
            },
            styleGuide: {
              type: Type.OBJECT,
              required: [
                "themeName",
                "colorPalette",
                "typography",
                "gridStyle",
                "moodAdjectives",
              ],
              properties: {
                themeName: { type: Type.STRING, description: "A beautifully curated name for the new design system theme." },
                colorPalette: {
                  type: Type.OBJECT,
                  required: ["primary", "secondary", "background", "surface", "accent", "textDark", "textLight"],
                  properties: {
                    primary: { type: Type.STRING, description: "Primary Brand Color hex (high contrast, delightful)" },
                    secondary: { type: Type.STRING, description: "Secondary Color hex" },
                    background: { type: Type.STRING, description: "Main landing Page Background hex (usually a clean cream, pure white, or deep rich dark blue/charcoal)" },
                    surface: { type: Type.STRING, description: "Card background or segment surface color hex" },
                    accent: { type: Type.STRING, description: "Vibrant eye-catching badge, loader or indicator hex" },
                    textDark: { type: Type.STRING, description: "High-contrast text color hex for light background blocks" },
                    textLight: { type: Type.STRING, description: "Text color for dark contrast background blocks" },
                  },
                },
                typography: {
                  type: Type.OBJECT,
                  required: ["headingFont", "bodyFont", "mainFontPairingDescription"],
                  properties: {
                    headingFont: { type: Type.STRING, description: "Recommended title Google font (e.g. 'Space Grotesk', 'Outfit', 'Playfair Display', 'Clash Display')." },
                    bodyFont: { type: Type.STRING, description: "Recommended readable clean body font (e.g. 'Inter', 'Albert Sans', 'DM Sans')." },
                    mainFontPairingDescription: { type: Type.STRING, description: "Design curation explanation." },
                  },
                },
                gridStyle: {
                  type: Type.STRING,
                  description: "Layout specification e.g., 'Spacious Single Page Flow', 'Fluid Minimal Grid', 'Bento Box UI Grid'.",
                },
                moodAdjectives: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3-4 adjectives describing the new atmosphere (e.g., 'Zen', 'Futuristic', 'Warm', 'Trustworthy').",
                },
              },
            },
            redesignedMockup: {
              type: Type.OBJECT,
              required: ["hero", "features", "stats", "ctaSection"],
              properties: {
                hero: {
                  type: Type.OBJECT,
                  required: ["badgeText", "title", "subtitle", "ctaText", "secondaryCtaText"],
                  properties: {
                    badgeText: { type: Type.STRING, description: "A highly concise micro-badge text (e.g., 'NEW PARADIGM')." },
                    title: { type: Type.STRING, description: "Perfect, high-converting hero headline." },
                    subtitle: { type: Type.STRING, description: "Supporting subtitle emphasizing key benefits." },
                    ctaText: { type: Type.STRING, description: "Primary action label." },
                    secondaryCtaText: { type: Type.STRING, description: "Secondary outline action label." },
                  },
                },
                features: {
                  type: Type.ARRAY,
                  description: "Three highly refined benefits solving current visual noise/confusion.",
                  items: {
                    type: Type.OBJECT,
                    required: ["iconName", "title", "description"],
                    properties: {
                      iconName: { type: Type.STRING, description: "Name of compatible Lucide icon (e.g., 'Sparkles', 'Shield', 'Layers', 'Cpu', 'TrendingUp', 'LayoutGrid', 'Tv', 'Heart', 'Zap', 'Clock')." },
                      title: { type: Type.STRING, description: "Core feature title." },
                      description: { type: Type.STRING, description: "Clear descriptive copy of the value." },
                    },
                  },
                },
                stats: {
                  type: Type.ARRAY,
                  description: "Key metrics cards to prove credibility.",
                  items: {
                    type: Type.OBJECT,
                    required: ["number", "label"],
                    properties: {
                      number: { type: Type.STRING, description: "E.g., '99.9%', '10x', '5k+'" },
                      label: { type: Type.STRING, description: "Supporting text" },
                    },
                  },
                },
                ctaSection: {
                  type: Type.OBJECT,
                  required: ["title", "description", "buttonText"],
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    buttonText: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      },
    });

    const parsedJson = JSON.parse(response.text?.trim() || "{}");
    res.json(parsedJson);
  } catch (error: any) {
    console.error("Evaluation endpoint error:", error);
    res.status(500).json({ error: error?.message || "Internal Server Error" });
  }
});

// Configure development or static production environment
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Web application redesign server running on http://localhost:${PORT}`);
  });
}

startServer();
