import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

dotenv.config();

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

const chat = {
  context:
    "Customer visiting a plane ticket office to inquire about flight options, prices, and booking.",
  conversation: [
    {
      speaker: "agent",
      message:
        "Good morning! Welcome to SkyHigh Airlines. How can I help you today?",
      user_replies: [
        "Hi, I'd like to check available flights.",
        "Good morning, I want to book a ticket.",
        "Hello, can you tell me about flight prices to New York?",
      ],
    },
    {
      speaker: "agent",
      message: "Sure! Could you tell me your destination and travel dates?",
      user_replies: [
        "I'm flying to New York on January 15th.",
        "I want to go to Los Angeles next Friday.",
        "My destination is London, leaving on February 5th and returning on February 20th.",
      ],
    },
    {
      speaker: "agent",
      message:
        "Great! We have several flights available. Are you looking for economy or business class?",
      user_replies: [
        "Economy, please.",
        "I'd like business class.",
        "Could you show me both options?",
      ],
    },
    {
      speaker: "agent",
      message:
        "Economy tickets for that route start at $350, and business class starts at $850. Would you like me to book it for you?",
      user_replies: [
        "Yes, please book an economy ticket.",
        "I`ll take a business class ticket.",
        "Can I see more flight options before booking?",
      ],
    },
    {
      speaker: "agent",
      message:
        "Sure! Here are a few other flights and times. Which one suits you best?",
      user_replies: [
        "I`ll take the 9 AM flight.",
        "The 3 PM option looks good.",
        "I need some time to decide, can you hold the options?",
      ],
    },
    {
      speaker: "agent",
      message:
        "Your ticket is booked! You`ll receive a confirmation email shortly. Would you like to add travel insurance?",
      user_replies: [
        "Yes, please add travel insurance.",
        "No, thank you.",
        "Can you explain what the insurance covers?",
      ],
    },
  ],
};

async function transcribeWithOpenRouter(filePath) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const fullPath = path.join(__dirname, "audio-3.wav");
  const audioBuffer = fs.readFileSync(fullPath);
  const base64Audio = audioBuffer.toString("base64");

  console.log("Sending to OpenRouter...");

  try {
    const response = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `
                Transcribe this audio, and determine if it goes along the context of this chat.
                The audio is supposed to be a response for ${
                  chat.conversation[2].message
                }. and the next prompt from the app is ${chat.conversation[3]}.
                The chat context is ${
                  chat.context
                } and the full conversation from the app side is ${JSON.stringify(
                chat.conversation.map((c) => c.message)
              )}
              `,
            },
            {
              type: "input_audio",
              input_audio: {
                data: base64Audio,
                format: "mp3",
              },
            },
          ],
        },
      ],
    });

    console.log("Transcription:");
    console.log(response.choices[0].message.content);
    console.log("full transcription:");
    console.log(response.choices);
  } catch (error) {
    console.error("Error during transcription:", error);
  }
}

transcribeWithOpenRouter("./audio.mp3");
