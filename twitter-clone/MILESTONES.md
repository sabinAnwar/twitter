# Milestones – what is implemented where

This project follows the [ReDI School Twitter Clone milestones](https://github.com/ReDI-School/fullstack_bootcamp/tree/main/projects/02_twitter_clone).
Each line shows **what** the milestone asks for → **where** it is in the code.

---

## Milestone 1: Next.js basics ✅

- Next.js install (App Router + TypeScript + Tailwind) → `package.json`, `tsconfig.json`, `next.config.ts`
- Home page `/` with the list of tweets → `app/page.tsx`
- Dynamic tweet page `/tweet/[id]` → `app/tweet/[id]/page.tsx`
- Navigation between feed and tweet (`<Link>`) → `app/components/TweetCard.tsx` (tweet text links to its page), `app/components/PageTitle.tsx` (← back)
- Tweets API route → `app/api/tweets/route.ts` (GET)
- **Server-side rendered feed**: `app/page.tsx` is a Server Component that reads the tweets on the server (`lib/tweets.ts` → `readTweets`) and passes them to the client `app/components/Feed.tsx` for posting, voting and deleting
- Reusable tweet component with author, content and time → `app/components/TweetCard.tsx`, `lib/format.ts` (`timeAgo`)
- TypeScript interface for a tweet → `app/types/tweet.ts`
- Global layout → `app/layout.tsx`
- Loading states → `app/loading.tsx`, `app/tweet/[id]/loading.tsx`, `<Suspense>` + `app/components/FeedSkeleton.tsx` in `app/page.tsx` and `app/tweet/[id]/page.tsx`
- Error handling → `app/error.tsx` (error page), `app/not-found.tsx` (404)
- Bonus: like button → `app/components/TweetCard.tsx` (now like + dislike, see Extra features)
- Bonus: form to add new tweets → `app/components/ComposeTweet.tsx`

## Milestone 2: API routes, routing, backend ✅

- API route with `GET` and `POST` → `app/api/hello/route.ts`
- Dynamic API route → `app/api/hello/[name]/route.ts`
- Reading and writing a file on disk → `app/api/hello/route.ts` (`note.txt`), page `app/hello/page.tsx`
- Create tweets and store them on disk (`tweets.json`) → done in commit `4d2bc0a`, later replaced by MongoDB in Milestone 3
- Typed request bodies and state → `app/api/tweets/route.ts`, `app/page.tsx`
- Styling with Tailwind, responsive layout and navigation (project README, week 2), colours and cards from the ReDI `sample-design` → `app/globals.css`, `app/layout.tsx`, `app/components/SideMenu.tsx` (clean solid card on the left: Home, Explore, Profile, Post a Tweet, dark mode and account; top bar + slide-in menu on phones), `app/components/HomeHero.tsx` (welcome banner with `app/components/CodingGirl.tsx`, an original animated anime-style girl coding, pure SVG + CSS), `app/components/Avatar.tsx` + `app/components/AnimatedEmoji.tsx` (animated Google Noto emoji characters instead of letters: tiny still picture, animation plays on hover), login with Log in / Sign up tabs, profile card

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
- Menu with login state → `app/components/SideMenu.tsx`
- Login + register page → `app/login/page.tsx`
- `POST /api/tweets` needs a login, author comes from the token → `app/api/tweets/route.ts`
- `GET` + `DELETE` with owner check (`401` / `400` / `403` / `404`) → `app/api/tweets/[id]/route.ts`
- `likedBy` field → `models/Tweet.ts` (stores user **ids** as ObjectIds with `ref: "User"`, not usernames; `scripts/migrate-likes-to-ids.mjs` converted the old data)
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

## Milestone 5: Deployment ✅

- **Live:** https://twitter-clone-seven-ashy.vercel.app (Vercel + MongoDB Atlas, new production database user and `JWT_SECRET`)

- Production build works (`npm run build`, `npm start`) → tested
- Secrets stay out of Git → `.gitignore` (`.env*`), template `.env.local.example`
- Code on GitHub → `github.com/sabinAnwar/twitter`
- Deployment steps (Vercel, environment variables, Atlas `0.0.0.0/0`) → `README.md`
- Read-only file system handled → `app/api/hello/route.ts`
- Build-time edge case → the home and tweet pages read MongoDB in Server Components, but only after `await connection()` inside `<Suspense>` (the `cacheComponents` way of `force-dynamic`), so `npm run build` never touches the database. Tested: the build passes with `MONGODB_URI` and `JWT_SECRET` empty.
- Production basics → no `NEXT_PUBLIC_` variables; every API route that changes data checks the login itself; JWT cookie is `httpOnly` and `secure` in production; `npm audit`: 0 vulnerabilities.
- Mallory's test → protected routes answer 401 without a cookie; no secrets in the frontend; no `.env` file has ever been committed (only `.env.local.example`).
- Stretch: Docker → `next.config.ts` (`output: "standalone"`), `Dockerfile`, `.dockerignore`
- ⏳ Optional stretch: a branch with its own preview URL; edit a tweet in Atlas and watch the live app change; static export of an M1 project to GitHub Pages; `docker build` + `docker run` locally.

## Bonus Toolbox (optional, the old Milestone 6) ✅

- **Tailwind polish: reusable Button** → `app/components/Button.tsx` (variants `primary` / `secondary` / `danger`, sizes `sm` / `md` / `lg`, passes through every normal button prop), used for Tweet, Comment, Log in and Try again.
- **Tailwind polish: dark mode** → `@custom-variant dark` + theme colours as CSS variables in `app/globals.css`; switch in the menu (`app/components/ThemeToggle.tsx`), saved in `localStorage`, otherwise follows the operating system; a tiny script in `app/layout.tsx` sets it before the page paints (no white flash).
- **Tailwind polish: small animations** → like / dislike icons pop (`animate-pop`), buttons shrink a little when pressed (`active:scale-95`), plus the animated avatars and coding girl.
- **Server Components & ISR** → `/explore` (`app/explore/page.tsx`): the 10 most liked tweets, the same for everybody. `lib/explore.ts` caches the list with `"use cache"` + `cacheLife({ revalidate: 30 })` (with `cacheComponents` this replaces `export const revalidate = 30`) and `cacheTag("explore")`; `POST` and `DELETE` call `revalidateTag("explore", "max")`, so a new tweet shows up right away. The page shows when the list was built. Tested: same time for 30 s, new time after that and right after posting. The build still never touches the database.
- **`proxy.ts` up close** → matcher (no redirect loop on `/login`), absolute redirect URL, `proxy` instead of `middleware`, and the route handlers still check the token themselves (Milestone 4).
- **Caching with Redis** → `lib/redis.ts` (ioredis, one client kept across hot reloads) + `lib/tweets.ts`: the feed is read from Redis first (`tweets:feed:*`, 60 s) and only on a miss from MongoDB. `GET /api/tweets` answers with `X-Cache: HIT` / `MISS`. Every change (new tweet, delete, like, dislike, comment) clears the cache, so nothing is stale. Only active when `REDIS_URL` is set; if Redis is missing or down, the app reads MongoDB as before. Locally: `docker run -d --name lets-tweet-redis -p 127.0.0.1:6379:6379 redis:7-alpine` and `REDIS_URL=redis://localhost:6379`. On Vercel: add a hosted Redis (e.g. Upstash from the Vercel Marketplace) and its `REDIS_URL`.

## Extra features (beyond the milestones)

- **Images in tweets** → pick an image in `app/components/ComposeTweet.tsx`; the browser shrinks it first (`lib/image.ts`, max 1600 px JPEG); `POST /api/tweets` accepts `FormData` (`app/api/tweets/route.ts`, JPEG/PNG/WebP/GIF, max 3 MB); stored in MongoDB (`image` in `models/Tweet.ts`) and served by `GET /api/tweets/[id]/image` (`app/api/tweets/[id]/image/route.ts`). Lists of tweets never include the image bytes (`select("-image.data")`).
- **Like and dislike (one per user)** → `likedBy` / `dislikedBy` in `models/Tweet.ts`; `POST /api/tweets/[id]/like` and `/dislike` (shared logic in `lib/reactions.ts`): click again to take it back, liking removes your dislike and the other way round. `context/LikesContext.tsx` keeps both lists with optimistic updates + rollback. These buttons replace the unlimited ▲/▼ counters of Milestone 3 in the UI; the M3 `PATCH` route with `$inc` is still in the API.
- **Comments** → `models/Comment.ts`; `GET` / `POST /api/tweets/[id]/comments` (login needed to post, author from the token); `DELETE /api/comments/[id]` (only your own: `401` / `400` / `403` / `404`); deleting a tweet deletes its comments. Server-rendered on the tweet page (`app/tweet/[id]/page.tsx` + `app/components/Comments.tsx`), comment count on every tweet card.

- **Optional IP allowlist (off)** → `proxy.ts` runs before every page, API route and image; only when `ALLOWED_IPS` is set (template in `.env.local.example`) do other IP addresses get `403 This app is private for now.` It is not set now, so everyone can open the app.
- **Faces hidden from everyone** → `lib/visibility.ts`: tweets whose image has `image.hasFaces: true` are left out of every query (feed, tweet page, image URL, likes, comments). The pictures stay in the database; `HIDE_FACE_IMAGES=false` in `.env.local` shows them on your own computer. When uploading, the tweet box asks "This picture shows people" (on by default).
- **Where the images are stored** → in MongoDB Atlas (database `twitter-clone`, collection `tweets`, field `image.data` of each tweet, about 1.7 MB for all screenshots), served by `GET /api/tweets/[id]/image`. They are not in the Git repository.
- **A lively class: made-up classmates, likes and comments** → `scripts/seed-community.mjs` creates 10 invented classmate accounts (`devdreamer`, `react_rita`, `bugbuster`, ...; not real people, random unknown passwords, so nobody can log in with them), gives each imported tweet the author from `scripts/slack-images.json` (the two Kahoot wins stay with `Sabin`), and adds likes, a few dislikes and the funny comments listed there. Everything it creates is marked `seeded: true`: running it again replaces its own likes/comments, real users' likes and comments are kept. Run after the import:
  `node --env-file=.env.local scripts/seed-community.mjs`
- **Import a folder of images as tweets** → `scripts/import-images.mjs` (shrinks each image with `sharp`, saves it in MongoDB; text and `hasFaces` come from `scripts/slack-images.json`; running it again updates instead of duplicating):
  `node --env-file=.env.local scripts/import-images.mjs "<folder>" <username>`

---

## Not done (optional extras)

- M5 stretch: preview deployments, static export to GitHub Pages → done in Vercel / a separate project
