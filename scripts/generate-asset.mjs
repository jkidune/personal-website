import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const DEFAULT_PROMPT =
  "Minimalist 3D geometric glass icon for a developer portfolio, isolated on a clean background";
const DEFAULT_OUTPUT = "portfolio-asset.png";
const DEFAULT_ASPECT_RATIO = "1:1";

function loadLocalEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!process.env.GEMINI_API_KEY && fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

function parseArgs(argv) {
  const options = {
    prompt: DEFAULT_PROMPT,
    output: DEFAULT_OUTPUT,
    aspectRatio: DEFAULT_ASPECT_RATIO,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--prompt" && argv[i + 1]) {
      options.prompt = argv[++i];
    } else if (arg === "--out" && argv[i + 1]) {
      options.output = argv[++i];
    } else if (arg === "--aspect-ratio" && argv[i + 1]) {
      options.aspectRatio = argv[++i];
    }
  }

  return options;
}

/**
 * Generates an image asset using Gemini Nano Banana 2.1 and writes it to disk.
 */
async function generateAsset() {
  loadLocalEnv();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY. Set it in .env.local or your environment.");
  }

  const { prompt, output, aspectRatio } = parseArgs(process.argv.slice(2));
  const ai = new GoogleGenAI({ apiKey });

  const interaction = await ai.interactions.create({
    model: "gemini-nano-banana-2.1",
    input: prompt,
    response_format: {
      type: "image",
      aspect_ratio: aspectRatio,
    },
  });

  const imageData = interaction.output_image?.data;
  if (!imageData) {
    throw new Error("No image was returned in interaction.output_image.");
  }

  const outputPath = path.resolve(process.cwd(), output);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, Buffer.from(imageData, "base64"));
  console.log(`Saved image to ${outputPath}`);
}

generateAsset().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
