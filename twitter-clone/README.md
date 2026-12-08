# Fullstack Tweets – Twitter Clone

A Twitter-style social feed built during the [ReDI School Full Stack Bootcamp](https://github.com/ReDI-School/fullstack_bootcamp/tree/main/projects/02_twitter_clone).

➡️ **See [MILESTONES.md](MILESTONES.md) for what each milestone implemented and where.**

**Features**

- Feed of tweets stored in MongoDB: text and pictures, like / dislike (one per person), comments
- Edit and delete your own tweets, notifications for likes and comments, clickable #hashtags with trending tags
- Register / log in with hashed passwords (bcrypt) and a JWT in an `httpOnly` cookie
- Protected API routes (only logged-in users can post, vote and like; you can only delete your own tweets)
- Protected `/profile` and `/notifications` pages (Next.js `proxy.ts` + client-side guard)
- Single-tweet pages rendered on the server (`/tweet/[id]`)
- Responsive design with Tailwind CSS, dark mode, loading skeletons, empty and error states
- Caching: Explore is rebuilt at most every 30 seconds (ISR), optional Redis cache for the feed

**Tech stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · MongoDB Atlas + Mongoose · bcryptjs · jsonwebtoken · ioredis (optional)

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in MONGODB_URI and JWT_SECRET
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> In MongoDB Atlas, make sure your IP address is allowed under **Network Access**, otherwise every database request fails with `MongooseServerSelectionError`.

## Project structure

```text
app/
├── page.tsx               home: server component, reads the tweets, then <Feed>
├── explore/               most liked tweets + trending hashtags (cached, ISR)
├── hashtag/[tag]/         all tweets with one hashtag
├── tweet/[id]/            single tweet + comments (server component)
├── login/ profile/ notifications/
├── components/            Feed, TweetCard, TweetText, ComposeTweet, Comments, SideMenu, Avatar, …
└── api/
    ├── auth/              register, login, logout, me
    ├── likes/             ids of the tweets I liked / disliked
    ├── notifications/     my notifications, mark as read
    ├── comments/[id]/     delete a comment
    └── tweets/            GET/POST, [id] GET/PATCH/PUT/DELETE, [id]/like, dislike, comments, image
context/                   AuthContext, LikesContext, NotificationsContext
lib/                       db, jwt, auth, tweets, reactions, notifications, hashtags, image, redis, …
models/                    Tweet, User, Comment, Notification, Hashtag (Mongoose)
scripts/                   import-images, seed-community, backfill-hashtags, migrate-likes-to-ids
proxy.ts                   redirects logged-out visitors away from /profile and /notifications
```

## API

| Method | Route | Auth | Description |
| :-- | :-- | :-- | :-- |
| `POST` | `/api/auth/register` | – | Create an account and log in |
| `POST` | `/api/auth/login` | – | Log in |
| `POST` | `/api/auth/logout` | – | Log out |
| `GET` | `/api/auth/me` | – | Who is logged in (`user: null` for guests) |
| `GET` | `/api/tweets` | – | All tweets, newest first |
| `POST` | `/api/tweets` | ✅ | Create a tweet (author comes from the token) |
| `GET` | `/api/tweets/:id` | – | One tweet |
| `PATCH` | `/api/tweets/:id` | ✅ | Vote, body `{ "type": "up" \| "down" }` |
| `PUT` | `/api/tweets/:id` | ✅ owner | Edit your own tweet, body `{ "content": "..." }` |
| `DELETE` | `/api/tweets/:id` | ✅ owner | Delete your own tweet (and its comments) |
| `GET` | `/api/tweets/:id/image` | – | The tweet's picture |
| `POST` | `/api/tweets/:id/like` | ✅ | Like / unlike |
| `POST` | `/api/tweets/:id/dislike` | ✅ | Dislike / take it back |
| `GET` / `POST` | `/api/tweets/:id/comments` | – / ✅ | Read / write comments |
| `DELETE` | `/api/comments/:id` | ✅ owner | Delete your own comment |
| `GET` | `/api/likes` | ✅ | Ids of the tweets you liked / disliked |
| `GET` | `/api/notifications` | ✅ | Your notifications (`?count=1`: only the unread count) |
| `POST` | `/api/notifications/read` | ✅ | Mark all as read |

## Production build

Always test the production build before deploying:

```bash
npm run build
npm start
```

## Deploying to Vercel (Milestone 5)

1. Push the code to GitHub (`.env.local` is ignored and must never be committed).
2. On [vercel.com](https://vercel.com/new), import the GitHub repository.
3. **Root Directory:** set it to `twitter-clone`, because the app is in a subfolder of the repository.
4. Under **Environment Variables**, add `MONGODB_URI` and `JWT_SECRET`. Use a **new, strong** `JWT_SECRET` for production, and never give them a `NEXT_PUBLIC_` prefix.
5. In MongoDB Atlas → **Network Access**, add `0.0.0.0/0`, because Vercel has no fixed IP address. Protect the database with a strong password and a database user that only has `readWrite` on this database.
6. Click **Deploy**. Every push to `main` deploys again automatically.

If the site loads but login or tweets fail, check the function logs in Vercel and the Network Access list in Atlas. After changing an environment variable, redeploy.
