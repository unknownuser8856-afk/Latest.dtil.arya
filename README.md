# SkillShare - Deployable Package

This package contains:

- `frontend/` - your existing HTML/CSS/JS (patched `app.js` to use backend APIs)
- `backend/` - Node.js + Express backend with routes:
  - `/api/auth` - register/login
  - `/api/videos` - upload + play signed URL
  - `/api/courses` - create & list courses
  - `/api/enroll` - enroll in courses

## Quick start (local dev)

1. Install dependencies:
   ```
   cd backend
   npm install
   ```

2. Create `.env` (copy `.env.example`) and configure:
   ```
   PORT=4000
   MONGODB_URI=mongodb://localhost:27017/skillshare
   JWT_SECRET=super-secret
   S3_BUCKET=
   S3_REGION=
   S3_ACCESS_KEY_ID=
   S3_SECRET_ACCESS_KEY=
   FRONTEND_ORIGIN=http://localhost:3000
   ```

3. Start backend:
   ```
   npm run dev
   ```

4. Open `http://localhost:4000` (server serves `frontend/index.html`).

Notes:
- If you don't configure S3, uploads will be stored in `backend/uploads/`.
- For production, configure S3 (or Supabase), HTTPS, and MongoDB Atlas.

