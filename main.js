import { GoogleGenAI } from "@google/genai";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY);

async function transcribeAudio(filePath) {
  // const model = genAI.getGenerativeModel({
  //   model: "gemini-2.0-flash",
  //   systemInstruction:
  //     "You are a professional transcriptionist. Outputs only the transcript",
  // });

  console.log("Uploading file...");

  const uploadResult = await genAI.files.upload({
    file: filePath,
    config: {
      mimeType: "audio/mpeg",
      displayName: "Meeting Record",
    },
  });

  const prompt = "Transcribe this audio";

  console.log("Prompting transcription...");

  const result = await genAI.models.generateContent({
    model: "gemini-2.0-flash",
    contents: [
      {
        fileData: {
          mimeType: uploadResult.mimeType,
          fileUri: uploadResult.uri,
        },
      },
      { text: prompt },
    ],
  });
  // const result = await model.generateContent([
  //   {
  //     fileData: {
  //       mimeType: uploadResult.file.mimeType,
  //       fileUri: uploadResult.file.uri,
  //     },
  //   },
  //   { text: prompt },
  // ]);

  const response = result.data;

  console.log("Transcription result:");
  console.log(response);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fullPath = path.join(__dirname, "audio.wav");

transcribeAudio(fullPath).catch(console.error);
