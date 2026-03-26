import QuizClient from "@/app/components/QuizClient";
import { words } from "@/app/data/context-words";

export default function ContextPage() {
  return <QuizClient words={words} categoryName="문맥규정 어휘" category="context" />;
}
