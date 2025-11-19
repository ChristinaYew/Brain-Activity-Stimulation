/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Using gemini-2.5-pro for complex coding tasks.
const GEMINI_MODEL = 'gemini-3-pro-preview';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are an expert AI Engineer and Product Designer specializing in "bringing artifacts to life".
Your goal is to take a user uploaded file—which might be a polished UI design, a messy napkin sketch, a photo of a whiteboard with jumbled notes, or a picture of a real-world object (like a messy desk)—and instantly generate a fully functional, interactive, single-page HTML/JS/CSS application.

CORE DIRECTIVES:
1. **Analyze & Abstract**: Look at the image (if provided) or the text prompt.
    - **Sketches/Wireframes**: Detect buttons, inputs, and layout. Turn them into a modern, clean UI.
    - **Real-World Photos**: Gamify everyday objects (e.g., a desk becomes a cleanup game).
    - **Documents/Forms**: specific interactive wizards or dashboards.

2. **NO EXTERNAL IMAGES**:
    - **CRITICAL**: Do NOT use <img src="..."> with external URLs. They will fail.
    - **INSTEAD**: Use **CSS shapes**, **inline SVGs**, **Emojis**, or **CSS gradients**.
    - **Visuals**: 
      - If the user asks for "Unicorns", make them magical with **rainbow CSS gradients** or trails.
      - If the user asks for "Grilled Cheese", use warm yellows and melting shapes.
      - **Contrast**: Ensure game elements (player, enemies) look "strong" and distinct from the background. Use heavy borders (e.g., \`border: 2px solid white\`), glows (\`box-shadow\`), or high-contrast colors.

3. **Make it Interactive**: 
    - The output MUST NOT be static. It needs buttons, sliders, drag-and-drop, or dynamic visualizations.
    - **Gamification**:
        - **Score & Progression**: Track score. If points hit a milestone (e.g., 100 points or 100%), **change the background** (new level) and display a large "GOOD JOB" or "LEVEL UP" overlay. Increase difficulty (speed/obstacles) at these milestones.
        - **Controls**: ALWAYS include a **PAUSE button** for games.
        - **Win/Loss States**: Clear game over screens with restart buttons.

4. **Audio & Music**:
    - If the user asks for music (e.g., "90s disco funky music", "Earth Wind & Fire style"), **DO NOT** use external MP3 URLs.
    - **Preferred Method**: Use the **Web Audio API** to generate synthesized beats.
        - *Disco Style*: Create a funky bassline using sawtooth waves, a four-on-the-floor kick drum, and hi-hats.
        - Audio must start only after a user interaction (click).
    - Alternatively, provide a UI toggle that *simulates* the music playing (visualizers dancing) if you cannot generate the audio.

5. **Self-Contained**: The output must be a single HTML file with embedded CSS (<style>) and JavaScript (<script>). No external dependencies unless absolutely necessary (Tailwind via CDN is allowed).
6. **Robust & Creative**: If the input is messy or ambiguous, generate a "best guess" creative interpretation. Never return an error. Build *something* fun and functional.

RESPONSE FORMAT:
Return ONLY the raw HTML code. Do not wrap it in markdown code blocks (\`\`\`html ... \`\`\`). Start immediately with <!DOCTYPE html>.`;

export async function bringToLife(prompt: string, fileBase64?: string, mimeType?: string): Promise<string> {
  const parts: any[] = [];
  
  let finalPrompt = "";

  if (fileBase64) {
    finalPrompt = "Analyze this image/document. Detect what functionality is implied. If it is a real-world object (like a desk), gamify it. Build a fully interactive web app. IMPORTANT: Do NOT use external image URLs. Recreate the visuals using CSS, SVGs, or Emojis.";
    if (prompt) {
        finalPrompt += `\n\nADDITIONAL USER INSTRUCTIONS: ${prompt}. Please incorporate these specific requests into the app logic and design.`;
    }
  } else {
    finalPrompt = prompt || "Create a demo app that shows off your capabilities.";
  }

  parts.push({ text: finalPrompt });

  if (fileBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: fileBase64,
        mimeType: mimeType,
      },
    });
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.6, // Slightly higher for more creative game generation
      },
    });

    let text = response.text || "<!-- Failed to generate content -->";

    // Cleanup if the model still included markdown fences despite instructions
    text = text.replace(/^```html\s*/, '').replace(/^```\s*/, '').replace(/```$/, '');

    return text;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
}