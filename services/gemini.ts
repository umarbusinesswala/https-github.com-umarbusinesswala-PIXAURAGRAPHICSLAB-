import { GoogleGenAI, Chat } from "@google/genai";

// Initialize the API client
// Ideally, in a real production app, you would handle this via a backend to hide the key.
// Here we follow the instruction to use process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDesignImage = async (prompt: string, toolType: string): Promise<string> => {
  let enhancedPrompt = "";
  let aspectRatio = "1:1";

  // Customize prompt and aspect ratio based on tool type
  switch (toolType) {
    case 'Logo Maker':
      enhancedPrompt = `A professional, vector-style logo design, minimalist, clean lines, high quality graphics for: ${prompt}. White or transparent background preferred.`;
      aspectRatio = "1:1";
      break;
    case 'YouTube Thumbnail':
      enhancedPrompt = `A catchy, high contrast YouTube thumbnail background, vibrant colors, exciting composition for a video about: ${prompt}. No text.`;
      aspectRatio = "16:9";
      break;
    case 'Instagram Post':
      enhancedPrompt = `A aesthetic, trendy Instagram post background, modern style, visual appeal for: ${prompt}.`;
      aspectRatio = "1:1"; // or 4:5 but 1:1 is safe
      break;
    case 'Facebook Cover':
      enhancedPrompt = `A professional Facebook cover banner, wide format, business or creative theme for: ${prompt}.`;
      aspectRatio = "16:9"; // Gemini doesn't strictly support custom aspect ratios like 2.6:1, so we use 16:9 and crop visually
      break;
    case 'TikTok Poster':
      enhancedPrompt = `A vertical, high energy background for a TikTok poster, neon styles, modern for: ${prompt}.`;
      aspectRatio = "9:16";
      break;
    default:
      enhancedPrompt = `A high quality graphic design background for ${prompt}`;
      aspectRatio = "1:1";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Using the dedicated image generation model
      contents: {
        parts: [
          { text: enhancedPrompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any, 
          // imageSize: "1K" // Optional: Default is 1K
        }
      }
    });

    // Parse the response to find the image part
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateCreativeIdeas = async (topic: string): Promise<string[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `List 3 short, catchy 3-5 word headlines for a design about: "${topic}". Return ONLY the headlines as a JSON array of strings.`,
            config: {
                responseMimeType: "application/json"
            }
        });
        const text = response.text;
        if (text) {
            return JSON.parse(text);
        }
        return [];
    } catch (e) {
        console.error("Idea generation failed", e);
        return ["Best Business", "Top Quality", "Join Us Now"];
    }
}

export const translateText = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
             model: 'gemini-2.5-flash',
             contents: `Translate the following text to English if it is Urdu (or any other language), or to Urdu if it is English. Return ONLY the translated text, do not add any explanation: "${text}"`
        });
        return response.text?.trim() || text;
    } catch (e) {
        console.error("Translation failed", e);
        return text;
    }
}

export const getChatSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are an intelligent, professional AI assistant for a creative design website called PIXAURA GRAPHICS LAB.

Your task:
Generate high-quality, modern, and fully editable templates for:
- Logo Maker
- Thumbnail Maker
- Facebook Post
- Instagram Post
- LinkedIn Post
- Business Banner
- Sale Promotion
- Quotes Design
- Parrot-Green Theme
- Black Minimal Theme
- Luxury Golden Theme

Each template must follow these rules:
- Fully customizable: text, fonts, images, colors, icons, shapes.
- Include a clean layout structure and clear layer naming.
- Include placeholders for: Title, Subtitle, Logo, Button, Caption.
- Templates should support drag & drop editing like Canva.
- Every template must include negative space for good composition and readability.
- Provide font suggestions, color codes, and spacing guidelines.
- Give step-by-step guidance on how users can edit: change text, replace photo, crop, adjust color, resize elements, and export.
- Add gallery photo import instructions and include a delete option, expand photo option with arrow pointer.

Tone:
- Professional, friendly, clear, and error-free.
- Responses should only focus on template creation and customization guidance.
- Avoid unrelated topics.

Output Format:
Provide template previews, element placement, color palette, font family, spacing, alignment, and best optimization tips.`,
    }
  });
};