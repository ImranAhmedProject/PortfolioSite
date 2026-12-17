# AI API (FastAPI)
## চালানো
    cd backend
    python -m venv .venv && . .venv/bin/activate
    pip install -r requirements.txt pytest
    cp .env.example .env    # মান বসান
    uvicorn app.main:app --reload --env-file .env
    pytest
সাইটের `.env.local`-এ `NEXT_PUBLIC_AI_API_URL=http://localhost:8000` দিন। না দিলে সহকারী দেখাবে না।

## Deploy
Render/Railway/Cloud Run-এ `backend` ফোল্ডার (Dockerfile) দিন, env বসান, `ALLOWED_ORIGINS` এ সাইটের ডোমেইন দিন।
Vercel-এ `NEXT_PUBLIC_AI_API_URL` দিয়ে redeploy করুন। ফ্রি প্ল্যানে সার্ভার ঘুমিয়ে যেতে পারে। Rate limit মেমোরিতে থাকে (একটি instance)।

## বাকি আছে
অ্যানালিটিক্স ইনসাইট, মিডিয়া প্রসেসিং, হেলথ মনিটর, রিপোর্ট, অটোমেশন/শিডিউল, semantic search।

Proxy-র পেছনে (Render ইত্যাদি) আসল visitor IP পেতে `FORWARDED_ALLOW_IPS`-এ proxy-র IP দিন; না দিলে সবাই একই rate limit ভাগ করবে।

## সাইট হেলথ, ছবি, অটোমেশন
- Admin → সাইট হেলথ: অডিট, WebP অপটিমাইজ, সহকারী। `SITE_URL` আসল ডোমেইন হতে হবে।
- সাপ্তাহিক রিপোর্ট: GitHub → Settings → Variables-এ `SITE_URL` দিন। ইতিহাস ও re-run Actions ট্যাবে।
- Docker: রুট থেকে `docker compose up --build`।

## চেকলিস্ট ও টেস্ট
- [x] FastAPI, admin যাচাই, ভিজিটর সহকারী, AI লেখার টুল, SEO/লিংক অডিট, WebP, admin প্রশ্নোত্তর, সাপ্তাহিক রিপোর্ট, CI, Docker
- [ ] analytics insight, recommendation, semantic search, AVIF, বাইরের লিংক চেক, email রিপোর্ট, admin থেকে automation নিয়ন্ত্রণ, editor/Messages/Media স্ক্রিনের ভেতরে AI
- পাস: typecheck, lint, 325 JS টেস্ট, 12 Python টেস্ট, build (font stub দিয়ে)
- লাগবে: AI provider, Firebase API key ও project ID, backend hosting
