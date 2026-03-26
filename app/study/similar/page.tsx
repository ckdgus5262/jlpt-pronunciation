import QuizClient from "@/app/components/QuizClient";
import { words } from "@/app/data/similar-words";

export default function SimilarPage() {
  return <QuizClient words={words} categoryName="유의표현 어휘" category="similar" />;
}
