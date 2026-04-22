import fs from "fs";
import { extractTextFromPDF } from "../utils/pdfPArser.js";
import { analyzeWithAI } from "../services/ai.service.js";

export const analyzeResume = async (req, res) => {
  try {
    const filePath = req.file.path;

    // 1. Extract text
    const text = await extractTextFromPDF(filePath);

    // 2. Send to AI
    const aiResponse = await analyzeWithAI(text);

    // 3. Log response
    // console.log("AI RESPONSE:\n", aiResponse);

    // 4. Delete file after processing
    fs.unlinkSync(filePath);

    res.json({
      message: "Resume analyzed successfully",
      data: aiResponse,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
};
