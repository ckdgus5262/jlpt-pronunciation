"use client";

import Link from "next/link";
import { useState } from "react";
import ThemeToggle from "@/app/components/ThemeToggle";
import AuthModal from "@/app/components/AuthModal";
import { useAuth } from "@/app/hooks/useAuth";
import { createClient } from "@/app/lib/supabase";

const categories = [
  {
    href: "/study/kanji",
    label: "한자읽기 어휘",
    jp: "漢字読み",
    desc: "N2·N1 복합 한자어 발음",
    count: 200,
    icon: "漢",
    accent: "from-blue-500/20 to-transparent",
  },
  {
    href: "/study/context",
    label: "문맥규정 어휘",
    jp: "文脈規定",
    desc: "문맥으로 의미가 결정되는 어휘",
    count: 50,
    icon: "文",
    accent: "from-violet-500/20 to-transparent",
  },
  {
    href: "/study/similar",
    label: "유의표현 어휘",
    jp: "言い換え類義",
    desc: "유사 의미 표현 비교",
    count: 50,
    icon: "義",
    accent: "from-emerald-500/20 to-transparent",
  },
  {
    href: "/study/usage",
    label: "용법 어휘",
    jp: "用法",
    desc: "특정 용법·문형 어휘",
    count: 50,
    icon: "法",
    accent: "from-amber-500/20 to-transparent",
  },
];

export default function Home() {
  const { user, loading } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  async function handleSignOut() {
    await createClient().auth.signOut();
  }

  return (
    <main className="min-h-screen bg-blue-600 flex flex-col px-6 py-14">
      {/* Top bar */}
      <div className="max-w-md mx-auto w-full flex items-center justify-between mb-10">
        <ThemeToggle />
        <div className="flex items-center gap-2">
          {!loading && (
            user ? (
              <>
                <Link
                  href="/history"
                  className="text-white/70 hover:text-white text-xs transition-colors px-3 py-1.5 rounded-full hover:bg-white/10"
                >
                  학습기록
                </Link>
                <button
                  onClick={handleSignOut}
                  className="text-white/70 hover:text-white text-xs transition-colors px-3 py-1.5 rounded-full hover:bg-white/10"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="text-white/80 hover:text-white text-xs border border-white/30 hover:border-white/60 px-3 py-1.5 rounded-full transition-all"
              >
                로그인
              </button>
            )
          )}
        </div>
      </div>

      {/* Header */}
      <div className="max-w-md mx-auto w-full space-y-2 mb-10">
        <p className="text-blue-200 text-xs tracking-widest font-medium uppercase">JLPT N1 · N2</p>
        <h1 className="text-4xl font-extrabold text-white leading-tight tracking-tight">
          日本語<br />発音練習
        </h1>
        {user && (
          <p className="text-blue-200 text-xs">{user.email}</p>
        )}
      </div>

      {/* Category Cards */}
      <div className="max-w-md mx-auto w-full grid grid-cols-2 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.href}
            href={cat.href}
            className={`
              group relative overflow-hidden
              bg-zinc-950 dark:bg-zinc-950 rounded-2xl p-6
              flex flex-col gap-3
              border border-zinc-800
              transition-all duration-300
              hover:border-zinc-600
              hover:scale-[1.03]
              hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)]
              active:scale-[0.97]
            `}
          >
            {/* Gradient accent on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${cat.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl`} />

            {/* Icon */}
            <span className="relative text-3xl font-black text-zinc-700 group-hover:text-zinc-400 transition-colors duration-300 leading-none">
              {cat.icon}
            </span>

            {/* Labels */}
            <div className="relative mt-auto space-y-0.5">
              <p className="text-white font-bold text-sm leading-tight group-hover:text-white transition-colors">
                {cat.label}
              </p>
              <p className="text-zinc-500 text-xs group-hover:text-zinc-400 transition-colors">{cat.jp}</p>
            </div>

            {/* Desc + count */}
            <div className="relative space-y-1">
              <p className="text-zinc-600 text-xs leading-snug group-hover:text-zinc-500 transition-colors">{cat.desc}</p>
              <p className="text-zinc-700 text-xs">{cat.count}단어</p>
            </div>

            {/* Arrow indicator */}
            <span className="absolute top-5 right-5 text-zinc-700 group-hover:text-zinc-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 text-xs">
              →
            </span>
          </Link>
        ))}
      </div>

      <p className="text-center text-blue-400/50 text-xs mt-10">
        마이크 발음 → 자동 채점 {user ? "· 학습 기록 저장 중" : ""}
      </p>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </main>
  );
}
