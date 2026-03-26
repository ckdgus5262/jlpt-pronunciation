/**
 * Step 2: 발음 유사도 채점
 * - 장음(おう→おお, えい→ええ), 촉음(っ), 요음(きょ) 정규화
 * - Levenshtein 거리 기반 유사도
 * - 오류 타입 감지
 */

export type ErrorType = "長音" | "促音" | "拗音" | "濁音" | "その他";

export interface ScoreResult {
  score: number;
  errors: ErrorType[];
}

// カタカナ → ひらがな変換
function katakanaToHiragana(text: string): string {
  return text.replace(/[\u30A1-\u30F6]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 0x60)
  );
}

// 발음상 동일한 표기 정규화
function normalize(text: string): string {
  return (
    katakanaToHiragana(text)
      // 小書き仮名を通常仮名に
      .replace(/ぁ/g, "あ")
      .replace(/ぃ/g, "い")
      .replace(/ぅ/g, "う")
      .replace(/ぇ/g, "え")
      .replace(/ぉ/g, "お")
      // 長音の一般的な口語発音パターン
      .replace(/おう/g, "おお")
      .replace(/こう/g, "こお")
      .replace(/そう/g, "そお")
      .replace(/とう/g, "とお")
      .replace(/のう/g, "のお")
      .replace(/ほう/g, "ほお")
      .replace(/もう/g, "もお")
      .replace(/よう/g, "よお")
      .replace(/ろう/g, "ろお")
      .replace(/ごう/g, "ごお")
      .replace(/ぞう/g, "ぞお")
      .replace(/どう/g, "どお")
      .replace(/ぼう/g, "ぼお")
      .replace(/ぽう/g, "ぽお")
      .replace(/えい/g, "ええ")
      .replace(/けい/g, "けえ")
      .replace(/せい/g, "せえ")
      .replace(/てい/g, "てえ")
      .replace(/ねい/g, "ねえ")
      .replace(/へい/g, "へえ")
      .replace(/めい/g, "めえ")
      .replace(/れい/g, "れえ")
      .replace(/げい/g, "げえ")
      .replace(/ぜい/g, "ぜえ")
      .replace(/でい/g, "でえ")
      .replace(/べい/g, "べえ")
      .replace(/ぺい/g, "ぺえ")
      // 長音符を直前の母音に展開（カタカナ）
      .replace(/ー/g, "")
  );
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function detectErrors(answer: string, input: string): ErrorType[] {
  const errors: ErrorType[] = [];

  // 長音ミス: 正解に長音パターンがあるのに入力が短い
  const longVowelPattern = /[おこそとのほもよろごぞどぼぽ]う|[えけせてねへめれげぜでべぺ]い|ー/;
  if (longVowelPattern.test(answer) && answer.length > input.length) {
    errors.push("長音");
  }

  // 促音ミス: 正解にっがあるのに入力にない
  if (answer.includes("っ") && !input.includes("っ")) {
    errors.push("促音");
  }

  // 拗音ミス: 正解に拗音があるのに入力が異なる
  const youonPattern = /[きしちにひみりぎじびぴ][ゃゅょ]/;
  if (youonPattern.test(answer)) {
    const answerYouon: string[] = answer.match(/[きしちにひみりぎじびぴ][ゃゅょ]/g) ?? [];
    const inputYouon: string[] = input.match(/[きしちにひみりぎじびぴ][ゃゅょ]/g) ?? [];
    if (answerYouon.some((y) => !inputYouon.includes(y))) {
      errors.push("拗音");
    }
  }

  // 濁音ミス
  const dakutenMap: Record<string, string> = {
    か: "が", き: "ぎ", く: "ぐ", け: "げ", こ: "ご",
    さ: "ざ", し: "じ", す: "ず", せ: "ぜ", そ: "ぞ",
    た: "だ", ち: "ぢ", つ: "づ", て: "で", と: "ど",
    は: "ば", ひ: "び", ふ: "ぶ", へ: "べ", ほ: "ぼ",
  };
  const answerDaku = [...answer].filter((c) => Object.values(dakutenMap).includes(c));
  const inputDaku = [...input].filter((c) => Object.values(dakutenMap).includes(c));
  if (answerDaku.length !== inputDaku.length) {
    errors.push("濁音");
  }

  return [...new Set(errors)];
}

export function scorePronunciation(answer: string, input: string): ScoreResult {
  const a = answer.trim();
  const b = input.trim();

  const errors = detectErrors(a, b);

  const normA = normalize(a);
  const normB = normalize(b);

  if (normA === normB) return { score: 100, errors: [] };
  if (normA.length === 0 || normB.length === 0) return { score: 0, errors };

  const distance = levenshtein(normA, normB);
  const maxLen = Math.max(normA.length, normB.length);
  const score = Math.max(0, Math.round(((maxLen - distance) / maxLen) * 100));

  return { score, errors };
}

export function getScoreLabel(score: number): { label: string; color: string } {
  if (score === 100) return { label: "完璧！", color: "text-emerald-400" };
  if (score >= 80) return { label: "とても良い", color: "text-green-400" };
  if (score >= 60) return { label: "まあまあ", color: "text-yellow-400" };
  if (score >= 40) return { label: "もう少し", color: "text-orange-400" };
  return { label: "頑張ろう！", color: "text-red-400" };
}
