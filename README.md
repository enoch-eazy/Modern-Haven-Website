# Modern Haven

An online store for gadgets and clothing for the whole family: consoles, watches, and fitness gear
alongside men's, women's, and kids' fashion. Delivering in Lagos.

This repo is the storefront: Next.js 15, React 19, Tailwind CSS 4, NextAuth.

The API lives in its own repo, [modern-haven-admin-api](https://github.com/enoch-eazy/modern-haven-admin-api)
(Node.js, Express 5, MongoDB). It serves this storefront at `/api/*` and the admin console at `/api/v1/*`,
and runs live at https://api.modernhaven.tech.

## Running locally

1. **Start the API** from a clone of `modern-haven-admin-api` (see its README for details):

   ```bash
   npm install
   cp .env.example .env    # set MONGODB_URI and JWT_SECRET
   npm run seed
   npm run dev             # http://localhost:5050
   ```

2. **Start the storefront** from the repo root:

   ```bash
   npm install
   cp .env.example .env.local   # set NEXTAUTH_SECRET
   npm run dev                  # http://localhost:4000
   ```

## Storefront environment

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_API_URL` | Where the API runs: `http://localhost:5050` locally, `https://api.modernhaven.tech` live |
| `NEXTAUTH_URL` | The storefront's own URL, e.g. `http://localhost:4000` |
| `NEXTAUTH_SECRET` | Long random string |

## Pages

Home, Shop (search, filters, sort), product pages, Cart, Checkout (delivery landmark + fee),
My orders, Men / Women / Kids & Teens, About, Contact, Log in, Sign up.

## CI

GitHub Actions runs a storefront build on every pull request (`.github/workflows/ci.yml`). The API's tests run in its own repo.
