# AI প্ল্যাটফর্ম: Codespaces থেকে GitHub-এ তোলার গাইড

রেপো: `https://github.com/ImranAhmedProject/PortfolioSite`

কাজ তিন ভাগে: **(ক)** Codespaces-এ ফাইল তুলে GitHub-এ push (ধাপ ২ থেকে ৬), **(খ)** backend deploy (ধাপ ৭, ৮), **(গ)** সেটিংস বসানো (ধাপ ৯, ১০)।
(ক) শেষ হলেও সাইট আগের মতোই চলবে। AI চালু হবে (খ) ও (গ) শেষে।

---

## ১. আপনি কী পাচ্ছেন

| ফাইল | কী আছে |
|---|---|
| `PortfolioSite-AI-Changes.zip` | শুধু নতুন ও বদলানো ফাইল (ছোট, প্রস্তাবিত) |
| `PortfolioSite-AI-Full.zip` | পুরো প্রজেক্ট |
| `CODESPACES_GUIDE.md` | এই গাইড |

**চালু হওয়ার পর কোথায় কী দেখবেন:**

- সাইটের ডান নিচে **AI** বাটন: ভিজিটর সহকারী (বাংলা ও ইংরেজি)
- `Ctrl+K` সার্চ: অর্থ ধরে `AI` চিহ্নিত ফলাফল (embeddings মডেল দিলে)
- Admin প্যানেলের সব পেজে **AI** বাটন: লেখা সিলেক্ট করে rewrite, অনুবাদ, SEO, ফিল্ডে বসানো
- Admin → **সাইট হেলথ**: SEO ও লিংক অডিট, ছবি WebP/AVIF, ডুপ্লিকেট খোঁজা, AI alt, AI ব্যবহার, অটোমেশন ও রিপোর্টের সময়সূচি
- Admin → **ইনসাইট**: পরিসংখ্যান, প্রজেক্ট ঘাটতি, মেসেজ বিশ্লেষণ, CSV
- `backend/`: Python (FastAPI) সার্ভার। `.github/workflows/`: CI ও দৈনিক/সাপ্তাহিক/মাসিক রিপোর্ট

---

## ২. Codespace খুলুন

1. GitHub-এ রেপো খুলুন: `ImranAhmedProject/PortfolioSite`
2. সবুজ **Code** বাটন → **Codespaces** ট্যাব → **Create codespace on main**
3. ১-২ মিনিট অপেক্ষা করুন। ব্রাউজারেই VS Code খুলবে।

ফ্রি অ্যাকাউন্টে মাসে ১২০ core-hour মেলে (২-core মেশিনে প্রায় ৬০ ঘণ্টা)। কাজ শেষে বন্ধ করুন (ধাপ ১৩)।

> ফোনে করলে Chrome-এ ⋮ → **Desktop site** চালু করুন। কম্পিউটারে করা অনেক সহজ।

## ৩. টার্মিনাল খুলে দেখে নিন

টার্মিনাল খুলুন: উপরের **☰ মেনু → Terminal → New Terminal**।

```bash
cd /workspaces/PortfolioSite
git status
node -v
```

- `git status`-এ `nothing to commit, working tree clean` আসা উচিত
- `node -v` কমপক্ষে `v20.9.0` হতে হবে। কম হলে:

```bash
nvm install 22
nvm use 22
```

## ৪. ফাইল তুলুন

1. বাঁ পাশে **Explorer** (ফাইলের আইকন) খুলুন
2. ফাঁকা জায়গায় রাইট-ক্লিক (ফোনে লং-প্রেস) → **Upload...**
3. `PortfolioSite-AI-Changes.zip` বেছে নিন। ফাইলটি `PortfolioSite` ফোল্ডারে আসবে

টার্মিনালে এই কমান্ডগুলো এক এক করে দিন:

```bash
cd /workspaces/PortfolioSite
git checkout -b ai-platform
unzip -o PortfolioSite-AI-Changes.zip
rm PortfolioSite-AI-Changes.zip
git status --short
```

`unzip: command not found` এলে প্রথমে এটি চালান, তারপর `unzip` লাইনটি আবার দিন:

```bash
sudo apt-get update && sudo apt-get install -y unzip
```

**`git status --short`-এ শুধু এগুলো আসবে:**

- বদলানো (৫টি): `.env.example`, `.gitignore`, `src/app/(site)/[locale]/layout.tsx`, `src/components/search/CommandPalette.tsx`, `src/features/admin/AdminShell.tsx`
- নতুন: `.github/`, `backend/`, `docker-compose.yml`, `docs/CODESPACES_GUIDE.md`, `src/components/assistant/`, `src/features/admin/AiAssist.tsx`, `AiTools.tsx`, `Automation.tsx`, `api.ts`, আর `src/app/(admin)/admin/(panel)/` এর `ai/`, `health/`, `insights/`

**এর বাইরে অন্য কোনো ফাইল বদলানো দেখালে থামুন** এবং সেটি ফেরত নিন: `git restore "ফাইলের/পথ"`

### ঐচ্ছিক: পুরো zip দিয়ে (ধাপ ৪-এর বিকল্প)

`PortfolioSite-AI-Full.zip` আপলোড করে (প্রায় ৬৫ MB, ধীর হতে পারে):

```bash
cd /workspaces/PortfolioSite
git checkout -b ai-platform
unzip -q PortfolioSite-AI-Full.zip -d /tmp/full
cp -a /tmp/full/PortfolioSite-main/. .
rm -rf /tmp/full PortfolioSite-AI-Full.zip
git status --short
```

এই zip আপনার আগের ডাউনলোড করা কপির ওপর বানানো। এরপর রেপোতে অন্য কিছু বদলালে সেগুলো ফেরত যেতে পারে। তাই উপরের তালিকার বাইরে কিছু `M` দেখালে `git restore` দিয়ে ফেরত নিন।

## ৫. যাচাই করুন

```bash
npm ci
npm run check
npm run build
```

- `npm run check`: type check, lint ও টেস্ট। ৩২৫টি টেস্ট পাস করা উচিত, কোনো ফেল নয়
- `npm run build`: শেষে পেজের তালিকা দেখালে ঠিক আছে

Python টেস্ট (ঐচ্ছিক):

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt pytest
python -m pytest -q
deactivate
cd ..
```

শেষে `35 passed` আসা উচিত।

## ৬. commit ও push

```bash
git add -A
git status --short
git commit -m "Add Python AI backend, visitor assistant, admin AI tools, automation and reports"
git push -u origin ai-platform
```

- `git status --short`-এ `.env` বা `.venv` কিছু দেখালে থামুন (দেখানোর কথা নয়)
- `Please tell me who you are` এলে এগুলো দিয়ে commit আবার চালান:

```bash
git config --global user.name "আপনার নাম"
git config --global user.email "আপনার-ইমেইল"
```

### push-এ `workflow` লেখা error এলে

বার্তাটি এমন: `refusing to allow ... to create or update workflow ... without workflow scope`। তখন workflow ফাইল বাদ দিয়ে push করুন:

```bash
git reset --soft HEAD~1
git restore --staged .github
git commit -m "Add Python AI backend, visitor assistant, admin AI tools and automation"
git push -u origin ai-platform
```

তারপর GitHub ওয়েবে ফাইল দুটো হাতে বানান। এর জন্য Codespace-এ ফাইলটি খুলে সব কপি করুন:

1. GitHub-এ রেপো খুলুন, ব্রাঞ্চ `ai-platform` বাছুন
2. **Add file → Create new file**
3. নাম: `.github/workflows/ci.yml`, ভেতরে Codespace-এর `.github/workflows/ci.yml`-এর লেখা পেস্ট করে **Commit changes**
4. একই ভাবে `.github/workflows/site-report.yml`

### main-এ মেশান (Pull Request, নিরাপদ পথ)

1. GitHub রেপো পেজে হলুদ ব্যানারে **Compare & pull request**
2. **Create pull request**
3. **Files changed** ট্যাবে দেখে নিন কী কী বদলেছে
4. **Merge pull request** → **Confirm merge**

টার্মিনাল থেকেই মেশাতে চাইলে:

```bash
git checkout main
git merge ai-platform
git push origin main
```

merge হলে আপনার Vercel নিজে নতুন deploy শুরু করবে (Vercel আগে থেকে সংযুক্ত থাকলে)।

---

## ৭. AI চাবি নিন (ঐচ্ছিক, Google Gemini উদাহরণ)

AI ছাড়াও সাইট, অডিট, ইনসাইট ও রিপোর্ট চলবে। AI চালাতে চাইলে:

1. `https://aistudio.google.com` → **Get API key** → **Create API key**
2. চাবিটি কপি করে রাখুন। কাউকে দেবেন না, GitHub-এ রাখবেন না

backend-এ যা বসবে (ধাপ ৮):

| নাম | মান |
|---|---|
| `AI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai/` |
| `AI_API_KEY` | আপনার চাবি |
| `AI_MODEL` | মডেলের নাম। Google-এর OpenAI-সামঞ্জস্য ডকুমেন্টে এখন উদাহরণ `gemini-3.8-flash`; AI Studio-র তালিকা দেখে নিন |
| `AI_EMBED_MODEL` | ঐচ্ছিক, embeddings মডেল (যেমন `gemini-embedding-001`)। না দিলে অর্থভিত্তিক সার্চ বন্ধ থাকবে, বাকি সব চলবে |

ফ্রি লিমিট ও মডেলের নাম বদলাতে পারে, তাই AI Studio-তে দেখে নিন। ছবির alt-এর জন্য ছবি বোঝে এমন মডেল লাগে। অন্য OpenAI-সামঞ্জস্যপূর্ণ প্রদানকারী বা Ollama-ও চলে (`backend/.env.example` দেখুন)।

## ৮. Backend deploy (Render, ফ্রি)

**আগে Codespace-এর টার্মিনালে এই কমান্ডে Firebase মান দেখুন:**

```bash
grep -n "apiKey\|projectId" src/config/firebase.ts
```

**Render-এ:**

1. `https://render.com` → **Get Started** → GitHub দিয়ে সাইন ইন
2. **New +** → **Web Service** → `PortfolioSite` রেপো বেছে **Connect** (অনুমতি চাইলে দিন)
3. এগুলো দিন: Name `portfolio-ai-api`, Language **Docker**, Branch `main` (merge-এর আগে পরীক্ষা করতে `ai-platform`), Root Directory `backend`, Instance Type **Free**
4. **Environment Variables** এ এগুলো বসান:

| নাম | মান |
|---|---|
| `SITE_URL` | আপনার সাইটের আসল ঠিকানা, যেমন `https://your-site.vercel.app` (শেষে `/` নয়) |
| `ALLOWED_ORIGINS` | একই ঠিকানা (একাধিক হলে কমা দিয়ে) |
| `FIREBASE_API_KEY` | উপরের কমান্ডে পাওয়া `apiKey`-এর মান |
| `FIREBASE_PROJECT_ID` | `imransiteinfo` (কমান্ডের `projectId`) |
| `FORWARDED_ALLOW_IPS` | `*` |
| `AI_DAILY_LIMIT` | `300` (দিনে সর্বোচ্চ AI কল, খরচ ঠেকাতে) |
| `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_EMBED_MODEL` | ধাপ ৭ |
| `GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_BRANCH` | ঐচ্ছিক, অটোমেশনের জন্য (নিচে) |

5. **Create Web Service** চাপুন। লগে **Live** না আসা পর্যন্ত অপেক্ষা করুন (৩-৮ মিনিট)
6. উপরের ঠিকানাটি (যেমন `https://portfolio-ai-api.onrender.com`) কপি করুন
7. ব্রাউজারে `ওই ঠিকানা/health` খুলুন। `{"ok":true,"ai":true}` আসা উচিত (`"ai":false` মানে AI-র মান বাকি)

নোট:

- Free instance ১৫ মিনিট কেউ না ঢুকলে ঘুমিয়ে যায়। পরের প্রথম রিকোয়েস্টে ৩০-৬০ সেকেন্ড লাগতে পারে
- Firebase API key-তে HTTP referrer সীমা থাকলে সেখানে `https://your-site.vercel.app/*` থাকতে হবে, কারণ backend এই ঠিকানা Referer হিসেবে পাঠায়
- ব্রাঞ্চে নতুন push গেলে Render নিজে আবার deploy করে

**GitHub টোকেন (ঐচ্ছিক, অটোমেশন ও সময়সূচি বদলের জন্য):**

1. GitHub → প্রোফাইল ছবি → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
2. Repository access: **Only select repositories** → `PortfolioSite`
3. Repository permissions: **Actions: Read and write** এবং **Contents: Read and write**
4. **Generate token** → কপি করুন (একবারই দেখায)
5. Render-এ `GITHUB_TOKEN` = টোকেন, `GITHUB_REPO` = `ImranAhmedProject/PortfolioSite`, `GITHUB_BRANCH` = `main`

## ৯. Vercel-এ ঠিকানা বসান

1. `vercel.com` → আপনার প্রজেক্ট → **Settings** → **Environment Variables**
2. Name: `NEXT_PUBLIC_AI_API_URL`, Value: Render-এর ঠিকানা (শেষে `/` নয়), Environment: Production (চাইলে Preview-ও)
3. **Save**
4. **Deployments** → সর্বশেষটির ⋯ → **Redeploy**

Redeploy বাধ্যতামূলক, কারণ এই মান build-এর সময় বসে। এটি না দিলে সাইটে AI বাটন আসবে না।

## ১০. GitHub-এ রিপোর্টের সেটিং

রেপো → **Settings** → **Secrets and variables** → **Actions**:

- **Variables** ট্যাব → **New repository variable**: Name `SITE_URL`, Value সাইটের ঠিকানা (এটি না দিলে রিপোর্ট জব বাদ যায়)
- Email চাইলে **Secrets** ট্যাবে: `SMTP_HOST`, `SMTP_PORT` (`465`), `SMTP_USER`, `SMTP_PASSWORD`, `REPORT_TO`

পরীক্ষা: রেপোর **Actions** ট্যাব → **Site report** → **Run workflow**।
রিপোর্ট ডিফল্টে দৈনিক। দৈনিক রিপোর্ট শুধু সাইটে সমস্যা হলে email করে, সাপ্তাহিক ও মাসিক সবসময় করে। সময়সূচি Admin → সাইট হেলথ → অটোমেশন থেকে বদলানো যায় (ধাপ ৮-এর GitHub টোকেন লাগবে)।

## ১১. পরীক্ষা করে দেখুন

1. সাইট খুলুন → ডান নিচে **AI** → "প্রজেক্ট দেখাও" লিখুন
2. `Ctrl+K` চেপে কিছু লিখুন
3. `/admin` → লগইন → **সাইট হেলথ** → **অডিট চালান**
4. Admin-এর যেকোনো লেখা সিলেক্ট করে **AI** বাটন চাপুন
5. **ইনসাইট** → **রিপোর্ট তৈরি করুন**

## ১২. সমস্যা ও সমাধান

| সমস্যা | কী দেখবেন |
|---|---|
| AI বাটনই নেই | `NEXT_PUBLIC_AI_API_URL` বসানো ও Redeploy হয়েছে কিনা |
| সহকারী "এখন উত্তর দেওয়া যাচ্ছে না" বলে | `ঠিকানা/health` খুলুন (ঘুমিয়ে থাকলে ১ মিনিট পর আবার); `ALLOWED_ORIGINS` সাইটের ঠিকানার সাথে হুবহু মিলতে হবে |
| Admin-এ `Invalid token` বা `Sign in required` | আবার লগইন; `FIREBASE_API_KEY` ঠিক কিনা; API key-র referrer সীমা |
| `Administrators only` | লগইন করা অ্যাকাউন্টের `adminProfiles` ডকুমেন্টে `role` = `admin` আছে কিনা |
| `AI provider is not configured` | `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY` |
| অটোমেশনে `GitHub answered 401/403/404` | `GITHUB_TOKEN`, `GITHUB_REPO` ও দুটো অনুমতি (Actions, Contents) |
| সময়সূচি সেভে 409 | workflow ফাইল হাতে বদলানো হয়েছে; GitHub-এ `site-report.yml` ঠিক করুন |
| `npm run build` ফেল করলে | টার্মিনালের শেষ ১০ লাইন আমাকে পাঠান |

কখনো `.env` ফাইল বা চাবি/টোকেন commit করবেন না। `.gitignore` এগুলো আটকায়, তবু `git status --short` দেখে নিন।

## ১৩. কাজ শেষে Codespace বন্ধ করুন

`github.com/codespaces` → আপনার codespace-এর ⋯ → **Stop codespace**। আর দরকার না থাকলে **Delete** করুন। push করা কাজ রেপোতে নিরাপদ থাকে।

## ১৪. পরে ঠিক করার কাজ: সাইটের GitHub লিংক

অডিট দেখিয়েছে `https://github.com/imran-s-project` 404 দেয়। আপনার আসল নাম `ImranAhmedProject` হলে, `main` আপডেট করে Codespace-এ:

```bash
git checkout main
git pull
sed -i 's#"https://github.com/imran-s-project"#"https://github.com/ImranAhmedProject"#' src/data/legacy/social.json
git diff src/data/legacy/social.json
git add -A
git commit -m "Fix GitHub profile link"
git push origin main
```

প্রজেক্টের `imran-s-project.github.io` লিংকগুলোও পুরনো নামে আছে। সেগুলো নিজে খুলে দেখে নিন।
