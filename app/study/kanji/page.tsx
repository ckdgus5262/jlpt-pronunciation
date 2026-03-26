import QuizClient from "@/app/components/QuizClient";
import { words } from "@/app/data/kanji-words";

export default function KanjiPage() {
  return <QuizClient words={words} categoryName="한자읽기 어휘" category="kanji" />;
}
