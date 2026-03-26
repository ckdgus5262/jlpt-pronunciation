import { createClient as _createClient } from "@supabase/supabase-js";

export type CorrectWord = {
  id: string;
  user_id: string;
  kanji: string;
  reading: string;
  meaning: string;
  level: string;
  category: string;
  score: number;
  created_at: string;
};

// 싱글턴 — 여러 번 호출해도 동일 인스턴스 반환 (IndexedDB lock 충돌 방지)
let _instance: ReturnType<typeof _createClient> | null = null;

export function createClient() {
  if (!_instance) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error(
        "환경변수 NEXT_PUBLIC_SUPABASE_URL 또는 NEXT_PUBLIC_SUPABASE_ANON_KEY 가 설정되지 않았습니다."
      );
    }
    _instance = _createClient(url, key);
  }
  return _instance;
}
