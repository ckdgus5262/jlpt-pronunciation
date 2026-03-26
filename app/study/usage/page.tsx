import QuizClient from "@/app/components/QuizClient";
import { words } from "@/app/data/usage-words";

export default function UsagePage() {
  return <QuizClient words={words} categoryName="용법 어휘" category="usage" />;
}
