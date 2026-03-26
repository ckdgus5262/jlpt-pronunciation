"use client";

interface ResultModalProps {
  score: number;
  correctReading: string;
  recognizedText: string;
  errors: string[];
  onNext: () => void;
  onRetry: () => void;
}

export default function ResultModal({
  score,
  correctReading,
  recognizedText,
  errors,
  onNext,
  onRetry,
}: ResultModalProps) {
  const isGood = score >= 80;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="w-full max-w-sm bg-zinc-900 border border-zinc-700 rounded-2xl p-8 space-y-6">

        {/* O / X + 점수 */}
        <div className="flex flex-col items-center gap-3">
          <div
            className={`w-24 h-24 rounded-full border-4 flex items-center justify-center
              ${isGood
                ? "border-emerald-400 bg-emerald-400/10"
                : "border-red-400 bg-red-400/10"
              }`}
          >
            <span className={`text-5xl font-bold ${isGood ? "text-emerald-400" : "text-red-400"}`}>
              {isGood ? "○" : "✕"}
            </span>
          </div>
          <p className={`text-3xl font-bold ${isGood ? "text-emerald-400" : "text-red-400"}`}>
            {score}점
          </p>
        </div>

        {/* 정답 vs 인식 비교 */}
        <div className="bg-zinc-800 rounded-xl px-5 py-4 space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-zinc-500">정답</span>
            <span className="text-zinc-200 text-lg">{correctReading}</span>
          </div>
          <div className="border-t border-zinc-700" />
          <div className="flex justify-between items-center">
            <span className="text-zinc-500">인식</span>
            <span className="text-zinc-200 text-lg">{recognizedText || "—"}</span>
          </div>
        </div>

        {/* 오류 뱃지 */}
        {errors.length > 0 && (
          <div className="flex flex-wrap gap-2 justify-center">
            {errors.map((e) => (
              <span
                key={e}
                className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 text-xs border border-zinc-700"
              >
                {e}に注意
              </span>
            ))}
          </div>
        )}

        {/* 버튼 */}
        <div className="flex gap-3">
          <button
            onClick={onRetry}
            className="flex-1 py-3 rounded-xl border border-zinc-600 text-zinc-400 text-sm hover:border-zinc-400 hover:text-zinc-200 transition-colors"
          >
            다시 하기
          </button>
          <button
            onClick={onNext}
            className="flex-1 py-3 rounded-xl bg-zinc-100 text-zinc-900 font-semibold text-sm hover:bg-white transition-colors"
          >
            다음 문제
          </button>
        </div>
      </div>
    </div>
  );
}
