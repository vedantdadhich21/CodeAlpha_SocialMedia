# CodeAlpha_SocialMedia

A full-stack mini social media platform built for the **CodeAlpha Full Stack Development Internship — Task 2**.

## 📱 Features

- **User Registration & Login** — JWT-based auth with unique username
- **User Profiles** — Avatar, bio, post/follower/following counts, edit profile
- **Feed** — Posts from people you follow + your own
- **Explore** — Browse & search all users and posts
- **Posts & Comments** — Create posts, add/delete comments
- **Like System** — Like/unlike posts with real-time count updates
- **Follow/Unfollow** — Follow users, view followers/following lists
- **Follow Suggestions** — Discover new people to follow

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, Vanilla CSS, Vanilla JS |
| Backend | Node.js + Express.js |
| Database | SQLite (via `better-sqlite3`) |
| Auth | JWT + bcryptjs |

## 🚀 Getting Started

```bash
npm install
npm start
```

Open **http://localhost:3002**

## 📁 Structure

```
CodeAlpha_SocialMedia/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── middleware/auth.js
│   └── routes/
│       ├── auth.js     # Register/Login
│       ├── posts.js    # Posts, likes, comments
│       ├── users.js    # Profiles, search
│       └── follows.js  # Follow/unfollow, suggestions
├── frontend/
│   ├── index.html      # Feed
│   ├── explore.html    # Discover
│   ├── profile.html    # User profile
│   ├── login.html
│   ├── register.html
│   ├── css/style.css
│   └── js/app.js
└── package.json
```
