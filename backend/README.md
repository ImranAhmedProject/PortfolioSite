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
- রিপোর্ট (`site-report.yml`): GitHub → Settings → Variables-এ `SITE_URL` দিন। সময়সূচি (দৈনিক/সাপ্তাহিক/মাসিক) Admin → সাইট হেলথ → অটোমেশন থেকে বদলানো যায়; টোকেনে Actions ও Contents দুটোতেই read/write লাগবে। দৈনিক রিপোর্ট শুধু সাইটে সমস্যা হলে email করে, সাপ্তাহিক ও মাসিক সবসময় করে। পুরনো `weekly-report.yml` রেপোতে থাকলে মুছে দিন।
- Docker: রুট থেকে `docker compose up --build`।

## Email রিপোর্ট (ঐচ্ছিক)
GitHub Secrets-এ `SMTP_HOST`, `SMTP_PORT` (SSL, 465), `SMTP_USER`, `SMTP_PASSWORD`, `REPORT_TO` দিন।

## চেকলিস্ট ও টেস্ট
- [x] FastAPI ও admin যাচাই, ভিজিটর সহকারী (পেজ পড়ে), সব admin পেজে AI (ফিল্ডে বসানো যায়), ইনসাইট ও CSV, প্রজেক্ট স্ট্যাটস, মেসেজ বিশ্লেষণ, SEO/লিংক/Open Graph/structured data অডিট, WebP/AVIF, ছবির AI alt, ডুপ্লিকেট ছবি খোঁজা, Media Library-তে সেভ, semantic search (সহকারী ও Ctrl+K), automation, দৈনিক/সাপ্তাহিক/মাসিক রিপোর্ট ও email, admin থেকে সময়সূচি বদল, সহকারীর প্রস্তাবিত কাজ নিশ্চিত করে চালানো, AI ব্যবহার গণনা, লগিং, CI, Docker
- [ ] বাকি: GA4 (সাইটে GA4 স্ক্রিপ্টই নেই; আগে সেটা যোগ করার সিদ্ধান্ত লাগবে)
- আংশিক: প্রজেক্ট স্ট্যাটস মানে কনটেন্টের ঘাটতি ও সংখ্যা, ভিজিট নয়; সহকারী শুধু অডিট ও রিপোর্ট চালানোর প্রস্তাব দিতে পারে; সহকারীর অ্যানিমেশন সাদামাটা; AI ব্যবহারের গণনা সার্ভার রিস্টার্টে শূন্য হয়; ডুপ্লিকেট খোঁজা প্রতিবার ৪০টি নতুন ছবি মেলায়
- semantic search চালু করতে `AI_EMBED_MODEL` দিন; না দিলে Ctrl+K সার্চ আগের মতোই থাকে
- গোপনীয়তা: মেসেজ বিশ্লেষণে বিষয় ও লেখা (নাম/ইমেইল ছাড়া) এবং ছবির alt-এ ছবির ছোট প্রিভিউ AI প্রদানকারীর কাছে যায়, শুধু আপনি বাটন চাপলে। ডুপ্লিকেট খোঁজায় ছবি AI-তে যায় না
- পাস: typecheck, lint, 325 JS, 34 Python, build (Google Fonts বাদে)
- যাচাই হয়নি: আসল AI, Firebase login, GitHub token (সময়সূচির কমিটসহ), SMTP, বাইরের লিংক (শুধু github.com আংশিক), মেসেজ বিশ্লেষণ, ছবির alt, আর ব্রাউজারে Ctrl+K semantic search ও ডুপ্লিকেট খোঁজা
- লাগবে: AI provider (alt-এর জন্য vision, semantic-এর জন্য embeddings মডেল), Firebase API key ও project ID, backend hosting, GitHub token
