# 🚀 GO LIVE IN 5 MINUTES — ZERO TECHNICAL SKILLS NEEDED

## Step 1 — Create a FREE GitHub account (2 min)
1. Go to **github.com**
2. Click **Sign up**
3. Use your email: katlegosesinyi142@gmail.com
4. Verify your email

## Step 2 — Upload this project to GitHub (2 min)
1. Once logged in, go to **github.com/new**
2. Repository name: `ks-solutions`
3. Set to **Private** (so your code is safe)
4. Click **Create repository**
5. On the next page, click **uploading an existing file**
6. **Drag and drop ALL the files from this folder** into the browser window
7. Click **Commit changes**

## Step 3 — Deploy for FREE on Railway (1 min)
1. Go to **railway.app**
2. Click **Start a New Project**
3. Click **Sign in with GitHub** (uses the account you just made)
4. Click **Deploy from GitHub repo**
5. Select **ks-solutions**
6. Railway deploys it automatically ✅

## Step 4 — Add your settings (2 min)
In Railway, click your project → **Variables** tab → Add these:

| Variable | Value |
|---|---|
| JWT_SECRET | (copy from below) |
| ADMIN_EMAIL | katlegosesinyi142@gmail.com |
| ADMIN_PASSWORD | (choose a password) |
| SMTP_USER | katlegosesinyi142@gmail.com |
| SMTP_PASS | (Gmail App Password — see below) |
| EMAIL_NOTIFY | katlegosesinyi142@gmail.com |
| NODE_ENV | production |

**JWT_SECRET** — use this one (already generated for you):
`8f3a9b2c1d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f`

**Gmail App Password:**
1. Go to myaccount.google.com → Security → 2-Step Verification → App passwords
2. Create one for "Mail" → copy the 16-character password → paste it as SMTP_PASS

## Step 5 — Get your live URL
- In Railway → click your service → **Settings** → **Generate Domain**
- Your site is live at something like: `https://ks-solutions-production.up.railway.app` 🎉

## That's it!
Your full website with working contact forms, email notifications, and admin panel is LIVE.

**Admin panel login:**
- URL: `https://YOUR-SITE.railway.app/api/auth/login`
- Email: katlegosesinyi142@gmail.com
- Password: whatever you set above
