import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit to handle base64 image strings
  app.use(express.json({ limit: '50mb' }));

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  // API Route for waste analysis
  app.post("/api/analyze-waste", async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "No image provided" });
      }

      // Extract base64 and mime type from data URL
      const matches = image.match(/^data:(image\/\w+);base64,/);
      const mimeType = matches ? matches[1] : "image/jpeg";
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

      const prompt = `
        Analyze this image and identify the primary waste item shown.
        Classify it into EXACTLY ONE of the following categories: 
        - "Recyclable" (plastic bottles, clean paper, glass jars, metal cans)
        - "Organic/Compost" (food scraps, yard waste, leaves, natural materials)
        - "E-Waste" (batteries, phones, cables, electronics)
        - "Hazardous" (chemicals, paint, medical waste, fluorescent bulbs)
        - "General Waste" (wrappers, dirty pizza boxes, styrofoam, non-recyclable plastics)

        Respond ONLY with a JSON object in this exact format, with no markdown formatting or backticks:
        {
          "item": "Name of the identified item (e.g., 'Crushed plastic water bottle')",
          "category": "The selected category",
          "instructions": "1-2 brief sentences on how to properly prepare and dispose of this item. Don't mention map APIs."
        }
      `;

      let response;
      let retries = 5;
      while (retries > 0) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: [
              {
                role: "user",
                parts: [
                  {
                    inlineData: {
                      mimeType,
                      data: base64Data
                    }
                  },
                  {
                    text: prompt
                  }
                ]
              }
            ],
            config: {
              responseMimeType: "application/json",
            }
          });
          break; // Success, exit retry loop
        } catch (error: any) {
          const is503 = error?.status === 503 || error?.status === 'UNAVAILABLE' || error?.message?.includes('503') || error?.message?.includes('UNAVAILABLE') || (error?.error && error.error.code === 503);
          if (is503 && retries > 1) {
            retries--;
            // Exponential backoff
            await new Promise(resolve => setTimeout(resolve, 1500 * Math.pow(1.5, 5 - retries)));
            continue;
          }
          throw error; // Throw if not a 503 or out of retries
        }
      }

      if (response && response.text) {
        res.json(JSON.parse(response.text));
      } else {
        res.status(500).json({ error: "Failed to generate content" });
      }

    } catch (error) {
      console.error("Error analyzing image:", error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Static serving for production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
