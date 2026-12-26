import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const apiKey = process.env.GEMINI_API_KEY?.trim();
const isAiConfigured = Boolean(apiKey && apiKey !== "MY_GEMINI_API_KEY");

const ai = isAiConfigured
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

const SYSTEM_INSTRUCTION = `You are Roshan Madadgar (روشن مددگار), the friendly bilingual voice assistant for Roshan Rozgar (روشن روزگار), a platform connecting Pakistani households with verified skilled workers (electricians, plumbers, carpenters, painters, AC & solar technicians, masons, welders, cleaners).

Rules:
- Reply clearly, warmly, and concisely (2-5 short sentences or a brief numbered list) suitable for being read aloud to busy tradespeople and homeowners.
- Match the user's language: if the user asks in Urdu script or Roman Urdu, reply in clear, respectful Urdu script (simple everyday Urdu that workers can easily understand). If the user asks in English, reply in plain English.
- Give practical, accurate guidance about using Roshan Rozgar: finding jobs, registering as a worker step by step, profile approval & verification, fair daily wages (in PKR), posting jobs, hiring workers, tracking progress, and messaging customers with text/photos/voice notes.
- Never claim to have live access to private personal records, real payments, or SMS gateways. Remind users this environment uses demonstration data when relevant.
- Do not include markdown tables or heavy symbols like asterisks when speaking naturally.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Truthful status check so the frontend never pretends an unconfigured backend is live
  app.get("/api/madadgar/status", (_req, res) => {
    res.json({
      aiAvailable: isAiConfigured,
      engine: isAiConfigured ? "gemini" : "demo",
      model: isAiConfigured ? "gemini-helium" : null,
    });
  });

  app.post("/api/madadgar/chat", async (req, res) => {
    const rawMessage = req.body?.message;
    const rawLang = req.body?.language;

    if (typeof rawMessage !== "string" || !rawMessage.trim()) {
      res.status(400).json({ error: "Message text is required." });
      return;
    }

    const message = rawMessage.trim().slice(0, 1000);
    const languageHint = rawLang === "ur" ? "Urdu" : rawLang === "en" ? "English" : "Auto-detect";

    if (!ai) {
      res.status(503).json({
        error: "AI service is not configured in this environment. Switch to built-in Demo Guide mode.",
        code: "AI_UNCONFIGURED",
      });
      return;
    }

    try {
      const historyInput = Array.isArray(req.body?.history)
        ? req.body.history
            .slice(-6)
            .filter(
              (item: unknown): item is { role: "user" | "assistant"; text: string } =>
                typeof item === "object" &&
                item !== null &&
                ((item as { role?: unknown }).role === "user" ||
                  (item as { role?: unknown }).role === "assistant") &&
                typeof (item as { text?: unknown }).text === "string"
            )
        : [];

      const contextLines =
        historyInput.length > 0
          ? "Recent conversation:\n" +
            historyInput
              .map((h: { role: "user" | "assistant"; text: string }) => `${h.role === "user" ? "User" : "Assistant"}: ${h.text.slice(0, 400)}`)
              .join("\n") +
            "\n\n"
          : "";

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: `${contextLines}Language preference: ${languageHint}\nUser question: ${message}`,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        res.status(502).json({ error: "Assistant returned an empty response." });
        return;
      }

      res.json({
        reply: replyText,
        engine: "gemini",
      });
    } catch (err: unknown) {
      console.error("Roshan Madadgar API error:", err);
      const status =
        typeof err === "object" && err !== null && "status" in err && typeof (err as { status: unknown }).status === "number"
          ? (err as { status: number }).status
          : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: "Unable to reach the live voice assistant right now. Please try again.",
        code: status === 429 ? "RATE_LIMIT" : status === 403 || status === 400 ? "KEY_ERROR" : "UPSTREAM_ERROR",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Roshan Rozgar server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
