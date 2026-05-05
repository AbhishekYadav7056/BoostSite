import { generateSEOKeywords } from "../backend/utils/aiHelper.js";
import dotenv from "dotenv";

dotenv.config({ path: "../backend/.env" });

async function test() {
  console.log("Testing AI generation...");
  const result = await generateSEOKeywords("best website in delhi noida", "we make ecommerce sites");
  console.log("FINAL RESULT:", result);
}

test();
