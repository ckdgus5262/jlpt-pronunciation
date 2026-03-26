"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { JapaneseWord } from "@/app/data/kanji-words";
import { useSpeechRecognition } from "@/app/hooks/useSpeechRecognition";
import { scorePronunciation } from "@/app/utils/scoring";
import ResultModal from "@/app/components/ResultModal";
import { createClient } from "@/app/lib/supabase";
import { useAuth } from "@/app/hooks/useAuth";

interface Props {
  words: JapaneseWord[];
  categoryName: string;
  category: string; // 'kanji' | 'context' | 'similar' | 'usage'
}

function pickRandom(words: JapaneseWord[], exclude?: JapaneseWord): JapaneseWord {
  const pool = exclude ? words.filter((w) => w.kanji !== exclude.kanji) : words;
  return pool[Math.floor(Math.random() * pool.length)];
}

function resolveToHiragana(text: string, map: Map<string, string>): string {
  if (map.has(text)) return map.get(text)!;
  let result = text;
  for (const [kanji, reading] of map) result = result.replace(kanji, reading);
  return result;
}

interface ModalState {
  open: boolean;
  score: number;
  recognizedText: string;
  errors: string[];
}

export default function QuizClient({ words, categoryName, category }: Props) {
  const [currentWord, setCurrentWord] = useState<JapaneseWord>(words[0]);
  const [showHint, setShowHint] = useState(false);
  const [modal, setModal] = useState<ModalState>({
    open: false, score: 0, recognizedText: "", errors: [],
  });
  const { user } = useAuth();
  const kanjiMap = new Map(words.map((w) => [w.kanji, w.reading]));

  useEffect(() => { setCurrentWord(pickRandom(words)); }, []);

  const { isListening, startListening, stopListening, resetTranscript, isSupported } =
    useSpeechRecognition();

  const saveCorrectWord = useCallback(async (word: JapaneseWord, score: number) => {
    if (!user) return;
    const supabase = createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from("correct_words") as any).insert({
      user_id: user.id,
      kanji: word.kanji,
      reading: word.reading,
      meaning: word.meaning,
      level: word.level,
      category,
      score,
    });
  }, [user, category]);

  const handleMicClick = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening((text) => {
        const hiragana = resolveToHiragana(text, kanjiMap);
        const { score, errors } = scorePronunciation(currentWord.reading, hiragana);
        setModal({ open: true, score, recognizedText: hiragana, errors });
        if (score >= 80) saveCorrectWord(currentWord, score);
      });
    }
  }, [isListening, startListening, stopListening, resetTranscript, currentWord, kanjiMap, saveCorrectWord]);

  const handleNext = useCallback(() => {
    setCurrentWord((prev) => pickRandom(words, prev));
    setShowHint(false);
    setModal({ open: false, score: 0, recognizedText: "", errors: [] });
  }, [words]);

  const handleRetry = useCallback(() => {
    setModal({ open: false, score: 0, recognizedText: "", errors: [] });
  }, []);

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/" className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors text-sm">
            ← 홈
          </Link>
          <div className="text-center">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{categoryName}</p>
            <p className="text-xs text-zinc-400">JLPT {currentWord.level}</p>
          </div>
          <p className="text-xs text-zinc-400">{words.length}단어</p>
        </div>

        {/* Word Card */}
        <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-10 text-center">
          <p className="text-6xl font-bold text-zinc-900 dark:text-white mb-6 tracking-wider">
            {currentWord.kanji}
          </p>
          <button
            onClick={() => setShowHint((v) => !v)}
            className="px-4 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-400 dark:text-zinc-500 text-xs hover:border-zinc-400 dark:hover:border-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            {showHint ? currentWord.meaning : "힌트 보기"}
          </button>
        </div>

        {/* 안내 */}
        <div className="rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-6 py-4 min-h-[56px] flex items-center justify-center">
          <p className="text-sm text-zinc-400 dark:text-zinc-600 text-center">
            {isListening ? "聞いています..." : "マイクボタンを押して発音してください"}
          </p>
        </div>

        {/* 로그인 안내 */}
        {!user && (
          <p className="text-center text-xs text-zinc-400">
            로그인하면 맞춘 단어가 저장됩니다
          </p>
        )}

        {/* Controls */}
        <div className="flex flex-col items-center gap-4">
          {!isSupported ? (
            <p className="text-xs text-red-400">このブラウザは音声認識に対応していません</p>
          ) : (
            <button
              onClick={handleMicClick}
              className={`w-20 h-20 rounded-full border-2 transition-all duration-200 flex items-center justify-center
                ${isListening
                  ? "border-red-500 bg-red-500/10 animate-pulse"
                  : "border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 hover:border-zinc-500 dark:hover:border-zinc-400"
                }`}
              aria-label={isListening ? "録音停止" : "録音開始"}
            >
              <MicIcon isActive={isListening} />
            </button>
          )}
          <button
            onClick={handleNext}
            className="w-full py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-400 text-sm hover:border-zinc-400 dark:hover:border-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            건너뛰기
          </button>
        </div>
      </div>

      {modal.open && (
        <ResultModal
          score={modal.score}
          correctReading={currentWord.reading}
          recognizedText={modal.recognizedText}
          errors={modal.errors}
          onNext={handleNext}
          onRetry={handleRetry}
        />
      )}
    </main>
  );
}

function MicIcon({ isActive }: { isActive: boolean }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
      stroke={isActive ? "#ef4444" : "#a1a1aa"} strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}
