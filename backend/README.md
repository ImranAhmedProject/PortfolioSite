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
- দৈনিক রিপোর্ট: GitHub → Settings → Variables-এ `SITE_URL` দিন। ইতিহাস ও re-run Actions ট্যাবে।
- Docker: রুট থেকে `docker compose up --build`।

## চেকলিস্ট ও টেস্ট
- [x] FastAPI, admin যাচাই, ভিজিটর সহকারী, সব admin পেজে AI, ইনসাইট ও CSV, SEO/লিংক অডিট, WebP/AVIF, সহকারীতে semantic search, automation, দৈনিক রিপোর্ট, CI, Docker
- [ ] email রিপোর্ট, বাইরের লিংক চেক, GA4, Media Library-তে সংযোগ, editor-এ সরাসরি বসানো, chat থেকে action, admin থেকে schedule বদল, সহকারীর পুরো পেজ পড়া
- পাস: typecheck, lint, 325 JS, 15 Python, build (Google Fonts বাদে)
- লাগবে: AI provider, Firebase API key ও project ID, backend hosting, GitHub token
