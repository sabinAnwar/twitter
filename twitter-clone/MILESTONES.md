# Milestones – what is implemented where

This project follows the [ReDI School Twitter Clone milestones](https://github.com/ReDI-School/fullstack_bootcamp/tree/main/projects/02_twitter_clone).
Each line shows **what** the milestone asks for → **where** it is in the code.

---

## Milestone 1: Next.js basics ✅

- Next.js install (App Router + TypeScript + Tailwind) → `package.json`, `tsconfig.json`, `next.config.ts`
- Home page `/` with the list of tweets → `app/page.tsx`
- Dynamic tweet page `/tweet/[id]` → `app/tweet/[id]/page.tsx`
- Navigation between feed and tweet (`<Link>`) → `app/components/TweetCard.tsx` (tweet text links to its page), `app/components/PageTitle.tsx` (← back)
- Tweets fetched from an API route → `app/api/tweets/route.ts` (GET), used in `app/page.tsx`
- Reusable tweet component with author, content and time → `app/components/TweetCard.tsx`, `lib/format.ts` (`timeAgo`)
- TypeScript interface for a tweet → `app/types/tweet.ts`
- Global layout → `app/layout.tsx`
- Loading states → `app/tweet/[id]/loading.tsx`, `<Suspense>` in `app/tweet/[id]/page.tsx`, "Loading tweets…" in `app/page.tsx`
- Error handling → `app/error.tsx` (error page), `app/not-found.tsx` (404), error message in `app/page.tsx`
- Bonus: like button → `app/components/TweetCard.tsx`
- Bonus: form to add new tweets → `app/components/ComposeTweet.tsx`

## Milestone 2: API routes, routing, backend ✅

- API route with `GET` and `POST` → `app/api/hello/route.ts`
- Dynamic API route → `app/api/hello/[name]/route.ts`
- Reading and writing a file on disk → `app/api/hello/route.ts` (`note.txt`), page `app/hello/page.tsx`
- Create tweets and store them on disk (`tweets.json`) → done in commit `4d2bc0a`, later replaced by MongoDB in Milestone 3
- Typed request bodies and state → `app/api/tweets/route.ts`, `app/page.tsx`
- Styling with Tailwind, responsive layout and navigation (project README, week 2) → `app/globals.css`, `app/layout.tsx` (two columns, top bar on phones), `app/components/Header.tsx`

## Milestone 3: Databases (MongoDB + Mongoose) ✅

- Connect to MongoDB Atlas (cached connection) → `lib/db.ts` (`makeSureDbIsReady`), `MONGODB_URI` in `.env.local`
- Tweet schema and model → `models/Tweet.ts`
- Create a tweet (`POST`) and read all tweets (`GET`) → `app/api/tweets/route.ts`
- Upvote / downvote with `$inc` (`PATCH`) → `app/api/tweets/[id]/route.ts`
- Delete a tweet (`DELETE`) → `app/api/tweets/[id]/route.ts`
- Frontend reads and writes the database through the API → `app/page.tsx` (`handleCreate`, `handleVote`, `handleDelete`)
- Read one tweet directly in a Server Component → `lib/tweets.ts` (`readTweet`), `app/tweet/[id]/page.tsx`

## Milestone 4: Authentication, protection, stateful UX ✅

- Packages `bcryptjs` + `jsonwebtoken`, secret `JWT_SECRET` → `package.json`, `.env.local`
- Sign and verify tokens → `lib/jwt.ts`
- `httpOnly` cookie helpers + `getAuthUser()` → `lib/auth.ts`
- User model (password stored only as a hash) → `models/User.ts`
- Register / login / logout / me → `app/api/auth/register/route.ts`, `login/route.ts`, `logout/route.ts`, `me/route.ts`
- AuthContext (who is logged in) → `context/AuthContext.tsx`
- Providers in the layout → `app/providers.tsx`, `app/layout.tsx`
- Header / menu with login state → `app/components/Header.tsx`
- Login + register page → `app/login/page.tsx`
- `POST /api/tweets` needs a login, author comes from the token → `app/api/tweets/route.ts`
- `GET` + `DELETE` with owner check (`401` / `400` / `403` / `404`) → `app/api/tweets/[id]/route.ts`
- `likedBy` field → `models/Tweet.ts`
- Like / unlike route (`$addToSet` / `$pull`) → `app/api/tweets/[id]/like/route.ts`
- My liked tweets → `app/api/likes/route.ts`
- LikesContext with optimistic update + rollback → `context/LikesContext.tsx`
- Layer 2 protection: proxy → `proxy.ts`
- Layer 1 protection: client guard on `/profile` → `app/profile/page.tsx`
- Stretch: delete button only on your own tweets → `app/components/TweetCard.tsx`
- Stretch: upvote / downvote also needs a login → `app/api/tweets/[id]/route.ts` (`PATCH`)
- Stretch: dynamic tweet page → `app/tweet/[id]/page.tsx`
- Stretch: `/api/auth/me` checks that the user still exists → `app/api/auth/me/route.ts`
- Extra: usernames are not case-sensitive → `app/api/auth/login/route.ts`, `register/route.ts`

## Milestone 5: Deployment ✅ (prepared) / ⏳ (Vercel deploy)

- Production build works (`npm run build`, `npm start`) → tested
- Secrets stay out of Git → `.gitignore` (`.env*`), template `.env.local.example`
- Code on GitHub → `github.com/sabinAnwar/twitter`
- Deployment steps (Vercel, environment variables, Atlas `0.0.0.0/0`) → `README.md`
- Read-only file system handled → `app/api/hello/route.ts`
- Stretch: Docker → `next.config.ts` (`output: "standalone"`), `Dockerfile`, `.dockerignore`
- ⏳ Still to do by you: import the repo on Vercel (Root Directory `twitter-clone`), add `MONGODB_URI` + a new `JWT_SECRET`, deploy, then register, tweet and like on the live URL

---

## Not done (optional extras)

- Bonus toolbox: dark mode, ISR, Redis caching → optional, not required for the milestones
- M5 stretch: preview deployments, static export to GitHub Pages → done in Vercel / a separate project
