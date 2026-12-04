# Web Scraper – MERN Application

Full-stack web scraper built with **MongoDB, Express.js, React (Vite) and Node.js**.
Users register, log in (JWT), scrape a public web page (title, description, headings, links, images),
and the result is stored in MongoDB database `webscraper`, collection `scraped_data`.

## Project structure

```
web-scraper-mern/
├── package.json          # root scripts (run client + server together)
├── server/               # Node.js + Express + Mongoose API
│   ├── config/db.js
│   ├── models/           # User.js, ScrapedData.js
│   ├── middleware/       # auth.js (JWT), error.js
│   ├── controllers/      # authController.js, scrapeController.js
│   ├── routes/           # authRoutes.js, scrapeRoutes.js
│   ├── utils/validateUrl.js
│   ├── server.js
│   └── .env              # local settings (edit if needed)
└── client/               # React (Vite) frontend
    ├── src/{api,context,components,pages}
    └── .env              # VITE_API_URL
```

## Run locally in VS Code

**Prerequisites:** Node.js 18+ and MongoDB Community Server running locally
(or a MongoDB Atlas connection string).

1. Extract the zip and open the `web-scraper-mern` folder in VS Code.
2. Open the terminal (Ctrl + `) and install everything once:
   ```
   npm run install-all
   ```
3. Make sure MongoDB is running locally. `server/.env` already uses
   `mongodb://localhost:27017/webscraper`. To use Atlas instead, put your Atlas
   connection string in `MONGODB_URI`.
4. Start the API and the website together:
   ```
   npm run dev
   ```
5. Open http://localhost:5173, register an account and scrape a page.

The API runs on http://localhost:5000. The database `webscraper` and collection
`scraped_data` are created automatically on the first save.

Run them separately if you prefer: `npm run server` and `npm run client`.

## Environment variables

| File | Variable | Purpose |
|---|---|---|
| server/.env | `PORT` | API port (Render sets this automatically) |
| server/.env | `MONGODB_URI` | Local or Atlas connection string |
| server/.env | `JWT_SECRET` | Secret used to sign tokens (use a long random value) |
| server/.env | `CLIENT_URL` | Frontend URL(s) allowed by CORS, comma separated |
| client/.env | `VITE_API_URL` | Backend base URL, e.g. `http://localhost:5000/api` |

## API endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create account |
| POST | /api/auth/login | Public | Log in, returns JWT |
| GET | /api/auth/me | Private | Current user |
| POST | /api/scrape | Private | Scrape a URL and save it |
| GET | /api/scrape | Private | List your saved pages |
| GET | /api/scrape/stats | Private | Get saved-page, heading and link totals for the dashboard |
| GET | /api/scrape/:id | Private | One saved page |
| DELETE | /api/scrape/:id | Private | Delete a saved page |

Private routes need the header `Authorization: Bearer <token>`.

## Deployment

**1. Database (MongoDB Atlas)**
Create a free cluster, add a database user, allow network access (`0.0.0.0/0` for Render),
and copy the `mongodb+srv://...` string. Add `/webscraper` as the database name in the string.

**2. Backend (Render)**
Push the project to GitHub, then create a *Web Service* on Render:
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `node server.js`
- Environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL)

**3. Frontend (Vercel or Netlify)**
Import the repo with Root Directory `client`, Build Command `npm run build`, Output `dist`.
Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.
(`vercel.json` and `public/_redirects` already handle React Router page refreshes.)
Finally, update `CLIENT_URL` on Render with the deployed frontend URL.

## Troubleshooting

- **`MongoDB connection error`**: MongoDB is not running. Start the MongoDB service, or use an Atlas URI.
- **`Cannot reach the server`** in the browser: the API is not running, or `VITE_API_URL` is wrong.
- **CORS error after deployment**: `CLIENT_URL` on Render must exactly match the frontend URL (no trailing path).
- Pages that build their content with JavaScript (e.g. many single-page apps) return little data,
  because the scraper reads the raw HTML only.
