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

## Email রিপোর্ট (ঐচ্ছিক)
GitHub Secrets-এ `SMTP_HOST`, `SMTP_PORT` (SSL, 465), `SMTP_USER`, `SMTP_PASSWORD`, `REPORT_TO` দিন।

## চেকলিস্ট ও টেস্ট
- [x] FastAPI ও admin যাচাই, ভিজিটর সহকারী (পেজ পড়ে), সব admin পেজে AI (ফিল্ডে বসানো যায়), ইনসাইট ও CSV, SEO/লিংক অডিট, WebP/AVIF ও Media Library-তে সেভ, semantic search, automation, দৈনিক ও email রিপোর্ট, CI, Docker
- [ ] বাকি: GA4, chat থেকে কাজ চালানো, admin থেকে সময়সূচি বদল, ছবি দেখে AI alt/ক্যাটাগরি, duplicate ছবি খোঁজা, সাপ্তাহিক ও মাসিক আলাদা রিপোর্ট, AI ব্যবহার গোনা, structured logging
- আংশিক: Messages-এ AI হাতে চালাতে হয়; semantic search শুধু সহকারীতে; অডিটে Open Graph ও structured data দেখা হয় না; project analytics নেই
- পাস: typecheck, lint, 325 JS, 18 Python, build (Google Fonts বাদে)
- যাচাই হয়নি: আসল AI, Firebase login, GitHub token, SMTP, বাইরের লিংক
- লাগবে: AI provider, Firebase API key ও project ID, backend hosting, GitHub token
