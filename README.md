# JLPT 발음 연습 (jlpt-pronunciation)

JLPT N1·N2 수험생을 위한 일본어 발음 연습 웹 애플리케이션입니다.
마이크로 직접 발음하면 AI가 채점하고 교정 피드백을 제공합니다.

## 주요 기능

- **음성 인식 채점** — Web Speech API로 발음을 인식하고 0~100점으로 채점
- **AI 피드백** — Gemini API가 틀린 발음(長音·促音·拗音·濁音)을 한국어로 교정
- **4개 카테고리** — 한자 읽기 / 문맥규정 / 유의표현 / 용법 어휘 학습
- **학습 기록** — 80점 이상 정답 단어를 Supabase에 저장하고 히스토리 확인
- **로그인/회원가입** — Supabase Auth 기반 사용자 인증
- **다크모드** — 라이트/다크 테마 전환 지원

## 기술 스택

- **Frontend** — Next.js 16, React 19, Tailwind CSS v4
- **AI** — Google Gemini API (`gemini-1.5-flash`)
- **Backend/DB** — Supabase (Auth + PostgreSQL)
- **음성 인식** — Web Speech API (Chrome 권장)

## 환경변수 설정

`.env.local` 파일을 생성하고 아래 값을 입력하세요.

```
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 실행 방법

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인할 수 있습니다.
