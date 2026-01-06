import { GoogleGenAI } from "@google/genai";
import { Job } from "../types";

// Helper to validate and clean Base64 strings
const cleanBase64 = (b64: string) => {
  return b64.replace(/^data:image\/[a-z]+;base64,/, "");
};

export const generateVideo = async (
  apiKey: string | undefined,
  job: Job
): Promise<string> => {
  // Prioritize the passed apiKey (manual input), fall back to environment variable
  const key = apiKey || process.env.API_KEY;

  if (!key) {
    throw new Error("API Key is missing. Please enter your API Key or select one.");
  }

  // Use the resolved key
  const ai = new GoogleGenAI({ apiKey: key });
  const { config } = job;

  let operation;
  
  // Prepare configuration
  const genConfig: any = {
    numberOfVideos: 1, // API usually supports 1 per request currently for Veo
    aspectRatio: config.aspectRatio,
    // Resolution is often fixed or model dependent, strict to 720p for compatibility
    resolution: '720p', 
  };

  try {
    if (config.inputType === 'IMAGE' && config.imageBase64 && config.imageMimeType) {
      // Image-to-Video
      operation = await ai.models.generateVideos({
        model: config.model,
        prompt: config.prompt, // Prompt is often optional or supportive for I2V
        image: {
          imageBytes: cleanBase64(config.imageBase64),
          mimeType: config.imageMimeType,
        },
        config: genConfig,
      });
    } else {
      // Text-to-Video
      operation = await ai.models.generateVideos({
        model: config.model,
        prompt: config.prompt,
        config: genConfig,
      });
    }

    // Polling Loop
    if (!operation) throw new Error("Failed to start generation operation.");

    while (!operation.done) {
      // Wait 5 seconds before checking again (Veo takes time)
      await new Promise((resolve) => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    // Extract Result
    const generatedVideos = operation.response?.generatedVideos;
    if (!generatedVideos || generatedVideos.length === 0) {
        throw new Error("Operation completed but no video was returned.");
    }

    const videoUri = generatedVideos[0].video?.uri;
    if (!videoUri) {
        throw new Error("No video URI found in response.");
    }

    // Fetch the actual video blob using the API key
    const videoResponse = await fetch(`${videoUri}&key=${key}`);
    if (!videoResponse.ok) {
        throw new Error(`Failed to download video bytes: ${videoResponse.statusText}`);
    }

    const videoBlob = await videoResponse.blob();
    // Create a local object URL
    return URL.createObjectURL(videoBlob);

  } catch (error: any) {
    console.error("Gemini Video Gen Error:", error);
    throw new Error(error.message || "Unknown error during video generation");
  }
};