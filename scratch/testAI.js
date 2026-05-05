import * as dotenv from 'dotenv';
import { resolve } from 'path';
import { generateSEOKeywords } from '../backend/utils/aiHelper.js';

// Load env from backend
dotenv.config({ path: resolve('../backend/.env') });

async function runTest() {
  console.log("TESTING AI HELPER...");
  console.log("Checking API Key exists:", !!process.env.GEMINI_API_KEY);

  const title = "New Fitness Center";
  const description = "Best gym in Delhi NCR";
  const businessName = "FitLife Gym";

  console.log(`\nInput: Title="${title}", Desc="${description}", Business="${businessName}"`);
  
  const result = await generateSEOKeywords(title, description, businessName);
  
  console.log("\nFINAL GENERATED SEO TAGS:");
  console.log(result);
}

runTest().catch(console.error);
