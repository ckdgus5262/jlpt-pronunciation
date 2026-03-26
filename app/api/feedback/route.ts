import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";
import { ErrorType } from "@/app/utils/scoring";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("환경변수 GEMINI_API_KEY 가 설정되지 않았습니다.");
}
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: NextRequest) {
  const { answer, input, errors } = (await req.json()) as {
    answer: string;
    input: string;
    errors: ErrorType[];
  };

  const errorHints =
    errors.length > 0 ? `検出されたエラータイプ: ${errors.join(", ")}` : "";

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  try {
    const result = await model.generateContent(`일본어 발음 선생님으로서 학습자의 발음 오류를 짧고 친절하게 교정해주세요.

정답 읽기: ${answer}
학습자 발음: ${input}
${errorHints}

규칙:
- 2~3문장 이내
- 한국어로 설명 (일본어 용어는 괄호에)
- 구체적인 발음 팁 포함
- 틀린 부분만 집중 설명`);

    const feedback = result.response.text();
    return NextResponse.json({ feedback });
  } catch (e) {
    console.error("Gemini error:", e);
    return NextResponse.json({ feedback: "" });
  }
}
