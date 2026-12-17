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
- [x] FastAPI ও admin যাচাই, ভিজিটর সহকারী (পেজ পড়ে), সব admin পেজে AI (ফিল্ডে বসানো যায়), ইনসাইট ও CSV, মেসেজ বিশ্লেষণ, SEO/লিংক/Open Graph/structured data অডিট, WebP/AVIF, ছবির AI alt, Media Library-তে সেভ, semantic search, automation, দৈনিক ও email রিপোর্ট, AI ব্যবহার গণনা, লগিং, CI, Docker
- [ ] বাকি: GA4, chat থেকে কাজ চালানো, admin থেকে সময়সূচি বদল, duplicate ছবি খোঁজা, আলাদা সাপ্তাহিক ও মাসিক রিপোর্ট
- আংশিক: semantic search শুধু সহকারীতে (সাইটের সার্চে নয়); project analytics নেই; AI ব্যবহারের গণনা সার্ভার রিস্টার্টে শূন্য হয়
- গোপনীয়তা: মেসেজ বিশ্লেষণে বিষয় ও লেখা (নাম/ইমেইল ছাড়া) এবং ছবির alt-এ ছবির ছোট প্রিভিউ AI প্রদানকারীর কাছে যায়, শুধু আপনি বাটন চাপলে
- পাস: typecheck, lint, 325 JS, 26 Python, build (Google Fonts বাদে)
- যাচাই হয়নি: আসল AI, Firebase login, GitHub token, SMTP, বাইরের লিংক (শুধু github.com আংশিক দেখা হয়েছে), মেসেজ বিশ্লেষণ ও ছবির alt (আসল প্রদানকারী দিয়ে)
- লাগবে: AI provider (ছবির alt-এর জন্য vision মডেল), Firebase API key ও project ID, backend hosting, GitHub token
