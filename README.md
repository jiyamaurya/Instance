# Instance — Mini Instagram Clone

A full-stack social app: posts, likes, comments, follows, real-time updates, dark mode, and Google OAuth.

## Stack

- **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS, Socket.io-client, Axios, react-hot-toast, react-icons.
- **Backend:** Node.js, Express 4, MongoDB (Mongoose 8), Passport Google OAuth 2.0, JWT (HttpOnly cookies), bcryptjs, Multer + Cloudinary, Socket.io.
- **Security:** bcrypt (12 rounds), HttpOnly+SameSite cookies, mongo-sanitize, xss-clean, helmet, CORS allow-list, rate-limited auth.

## Repo layout

```
instance/
├── backend/    Express API + Socket.io
└── frontend/   Next.js app
```

## 1. Prerequisites

- Node.js ≥ 18
- MongoDB running locally (`mongod`) **or** a free Atlas cluster
- Cloudinary account (free tier is fine)
- Google OAuth client (for the “Continue with Google” button)

## 2. Configure environment variables

### Backend — `backend/.env`

Copy `backend/.env.example` → `backend/.env` and fill in:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
MONGO_URI=mongodb://127.0.0.1:27017/instance

JWT_ACCESS_SECRET=change_me_to_a_long_random_string
JWT_REFRESH_SECRET=change_me_to_another_long_random_string
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

### Frontend — `frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 3. Install & run

Open two terminals.

### Backend

```bash
cd backend
cp .env.example .env   # then edit the values
npm install
npm run dev            # nodemon on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local   # then edit the values
npm install
npm run dev                  # next dev on http://localhost:3000
```

Visit **http://localhost:3000** and sign up / log in.

## 4. Google OAuth setup

1. Go to **Google Cloud Console → APIs & Services → Credentials**.
2. Create **OAuth client ID → Web application**.
3. Authorized JavaScript origins: `http://localhost:3000`
4. Authorized redirect URIs: `http://localhost:5000/api/auth/google/callback`
5. Copy Client ID + Client Secret into `backend/.env`.
6. Make sure `passport-google-oauth20` can read your email — the consent screen must include the **email** and **profile** scopes (already requested by the strategy).

The flow:

- Click **Continue with Google** → redirect to Google's consent screen
- After consent → Google redirects back to `/api/auth/google/callback`
- The backend sets `accessToken` + `refreshToken` HttpOnly cookies and 302s to `/auth/google/callback`
- That tiny Next.js page refreshes the auth context and routes you to `/feed`

## 5. Feature checklist

| Feature                                       | Status |
| --------------------------------------------- | :----: |
| Signup / login / logout                       |   ✅   |
| JWT access + refresh (HttpOnly cookies)       |   ✅   |
| Bcrypt password hashing (12 rounds)           |   ✅   |
| Protected routes                              |   ✅   |
| Post creation + Cloudinary upload             |   ✅   |
| Feed with infinite scroll / pagination        |   ✅   |
| Like / unlike with real-time count (Socket)   |   ✅   |
| Comments + delete, real-time                  |   ✅   |
| Profile page, edit avatar/bio/fullname        |   ✅   |
| Follow / unfollow                             |   ✅   |
| Save / bookmark posts                         |   ✅   |
| Real-time notifications (like / comment / follow) |   ✅  |
| Light + dark mode toggle (persisted)          |   ✅   |
| Responsive: sidebar (desktop) + bottom bar (mobile) | ✅ |
| Reusable components (Avatar, Modal, PostCard…) |  ✅   |
| Skeleton loaders, toast notifications         |   ✅   |
| XSS / NoSQL injection sanitization            |   ✅   |
| Rate limit on auth & global                   |   ✅   |
| CORS allow-list                               |   ✅   |
| File-type & size validation                   |   ✅   |
| No secrets returned from any API              |   ✅   |
| `.env.example` provided, no hardcoded keys    |   ✅   |
| Delete-my-account endpoint                    |   ✅   |

## 6. API quick reference

| Method | Path                                  | Notes                                  |
| ------ | ------------------------------------- | -------------------------------------- |
| POST   | `/api/auth/signup`                    | rate-limited                           |
| POST   | `/api/auth/login`                     | rate-limited                           |
| POST   | `/api/auth/logout`                    | protected                              |
| POST   | `/api/auth/refresh`                   | rotates tokens                         |
| GET    | `/api/auth/me`                        | protected                              |
| DELETE | `/api/auth/me`                        | protected, cascades                    |
| GET    | `/api/auth/google`                    | start OAuth                            |
| GET    | `/api/auth/google/callback`           | OAuth callback                         |
| GET    | `/api/posts?page=N&limit=N&userId=X`  | paginated feed                         |
| POST   | `/api/posts`                          | multipart, `image` + `caption`         |
| GET    | `/api/posts/saved`                    | protected                              |
| GET    | `/api/posts/:id`                      |                                        |
| POST   | `/api/posts/:id/like`                 | toggle                                 |
| POST   | `/api/posts/:id/save`                 | toggle                                 |
| DELETE | `/api/posts/:id`                      | owner only                             |
| GET    | `/api/comments/post/:postId`          |                                        |
| POST   | `/api/comments/post/:postId`          | `{ text }`                             |
| DELETE | `/api/comments/:id`                   | owner only                             |
| GET    | `/api/users/:username`                |                                        |
| PUT    | `/api/users/me`                       | multipart `avatar` + fields            |
| POST   | `/api/users/:id/follow`               | toggle                                 |
| GET    | `/api/users/search?q=`                | protected                              |
| GET    | `/api/users/suggested`                | protected                              |
| GET    | `/api/notifications`                  | protected                              |
| POST   | `/api/notifications/read`             | mark all read                          |

## 7. Socket events

Emitted by the server:

- `post:like`     `{ postId, likesCount, likedBy }`
- `post:delete`   `{ postId }`
- `comment:new`   `{ postId, comment, commentsCount }`
- `comment:delete` `{ postId, commentId, commentsCount }`
- `notification:new` (sent only to recipient) `{ _id, type, sender, post, text, createdAt }`

Client uses these via `useSocketEvent` in any component.

## 8. Production tips

- Set `NODE_ENV=production` → cookies become `Secure`, `SameSite=None`.
- Put the API behind HTTPS, set `CLIENT_URL` to the real frontend origin.
- Rotate `JWT_*_SECRET` periodically; refresh tokens are 7d by default.
- Configure a Mongo Atlas IP allow-list.

Enjoy building! 💜
