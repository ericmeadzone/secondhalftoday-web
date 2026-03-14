# Second Half Today

Simple, trustworthy tools for adults in the second half of life to stay independent, organized, and protected.

## Stack

- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (Auth + Postgres)
- **Vercel** (deployment)
- **Zod**, **Lucide React**, **date-fns**

## Setup

1. **Clone and install**

   ```bash
   cd secondhalftoday-web
   npm install
   ```

2. **Supabase**

   - Create a project at [supabase.com](https://supabase.com)
   - Run `supabase/schema.sql` in the SQL editor
   - Copy `.env.local.example` to `.env.local`
   - Add your Supabase URL and anon key

3. **Run locally**

   ```bash
   npm run dev
   ```

## Project structure

```
src/
├── app/
│   ├── (marketing)/   # Landing, pricing, privacy
│   ├── (auth)/        # Login, signup
│   ├── (app)/         # Dashboard, My Day, My Home, Scam Shield, Settings
│   └── api/           # API routes
├── components/
│   ├── layout/        # AppSidebar, AppHeader, AuthGate
│   ├── modules/       # Feature-specific components
│   └── ui/            # Button, Input, Card, etc.
├── lib/               # Supabase, validations, utilities
└── types/             # TypeScript types
```

## Deploy

Connect the repo to [Vercel](https://vercel.com) and add the same env vars. Deployments run on push.
