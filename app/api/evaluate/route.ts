import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("환경변수 GEMINI_API_KEY 가 설정되지 않았습니다.");
}
const genAI = new GoogleGenerativeAI(apiKey);

export interface EvaluateResult {
  score: number;
  hiraganaInput: string;
  errors: string[];
  feedback: string;
}

export async function POST(req: NextRequest) {
  const { answer, speechText } = (await req.json()) as {
    answer: string;
    speechText: string;
  };

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `You are a Japanese pronunciation teacher. Evaluate the student's pronunciation.

Correct reading (hiragana): ${answer}
Student's speech recognition result: ${speechText}

Steps:
1. Convert the student's text to hiragana (handle kanji, katakana, mixed input)
2. Normalize long vowels: おう→おお, えい→ええ
3. Compare with the correct reading using similarity (0-100)
4. Detect errors from: 長音 (long vowel missing), 促音 (double consonant missing), 拗音 (compound kana error), 濁音 (voiced consonant error)
5. If score < 100, write 2-3 sentence feedback in Korean explaining the mistake

Respond with valid JSON only, no markdown:
{
  "score": <0-100>,
  "hiraganaInput": "<converted hiragana>",
  "errors": [],
  "feedback": "<Korean feedback, or empty string if perfect>"
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // JSON 블록 추출 (```json ... ``` 감싸진 경우 대비)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");

    const data = JSON.parse(jsonMatch[0]) as EvaluateResult;
    return NextResponse.json(data);
  } catch (e) {
    console.error("Gemini evaluate error:", e);
    return NextResponse.json({
      score: -1,
      hiraganaInput: speechText,
      errors: [],
      feedback: "",
    });
  }
}
