"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, CorrectWord } from "@/app/lib/supabase";
import { useAuth } from "@/app/hooks/useAuth";

const CATEGORY_LABELS: Record<string, string> = {
  kanji: "한자읽기",
  context: "문맥규정",
  similar: "유의표현",
  usage: "용법",
};

const TABS = ["all", "kanji", "context", "similar", "usage"] as const;
type Tab = (typeof TABS)[number];

function ScoreBadge({ score }: { score: number }) {
  const color =
    score === 100 ? "bg-emerald-500/20 text-emerald-400" :
    score >= 80   ? "bg-green-500/20 text-green-400" :
                    "bg-zinc-700 text-zinc-400";
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${color}`}>
      {score}점
    </span>
  );
}

function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
      {CATEGORY_LABELS[category] ?? category}
    </span>
  );
}

export default function HistoryPage() {
  const { user, loading } = useAuth();
  const [words, setWords] = useState<CorrectWord[]>([]);
  const [tab, setTab] = useState<Tab>("all");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return; // auth 확인 중에는 대기
    if (!user) {
      setFetching(false); // 비로그인 → 로딩 종료
      return;
    }
    const supabase = createClient();
    supabase
      .from("correct_words")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setWords((data as CorrectWord[]) ?? []);
        setFetching(false);
      });
  }, [user, loading]);

  const filtered = tab === "all" ? words : words.filter((w) => w.category === tab);

  if (loading || fetching) {
    return (
      <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="flex gap-1">
          {[0,1,2].map(i => (
            <span key={i} className="w-2 h-2 rounded-full bg-zinc-400 animate-bounce"
              style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-zinc-500 text-sm">로그인이 필요합니다</p>
        <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">← 홈으로</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 px-4 py-12">
      <div className="max-w-md mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/" className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 text-sm transition-colors">
            ← 홈
          </Link>
          <div className="text-center">
            <h1 className="text-base font-bold text-zinc-900 dark:text-zinc-100">학습 기록</h1>
            <p className="text-xs text-zinc-400">총 {words.length}개 저장됨</p>
          </div>
          <div className="w-10" />
        </div>

        {/* Category Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
          {TABS.map((t) => {
            const count = t === "all" ? words.length : words.filter(w => w.category === t).length;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                  ${tab === t
                    ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                    : "bg-white dark:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                  }`}
              >
                {t === "all" ? "전체" : CATEGORY_LABELS[t]} {count > 0 && <span className="ml-0.5 opacity-60">{count}</span>}
              </button>
            );
          })}
        </div>

        {/* Word List */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 space-y-2">
            <p className="text-zinc-400 text-sm">아직 기록이 없습니다</p>
            <p className="text-zinc-600 text-xs">발음 연습 후 80점 이상이면 자동 저장됩니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((w) => (
              <div
                key={w.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-5 py-4 flex items-center gap-4"
              >
                {/* Kanji */}
                <p className="text-2xl font-bold text-zinc-900 dark:text-white min-w-[3rem] text-center">
                  {w.kanji}
                </p>

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">{w.reading}</p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate">{w.meaning}</p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <CategoryBadge category={w.category} />
                    <span className="text-zinc-600 text-xs">{w.level}</span>
                  </div>
                </div>

                {/* Score + date */}
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <ScoreBadge score={w.score} />
                  <p className="text-xs text-zinc-600">
                    {new Date(w.created_at).toLocaleDateString("ko-KR", { month: "short", day: "numeric" })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
