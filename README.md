# DREAM WEB Studio

**Premium Websites. Affordable Prices.**  
*Your Vision. Our Creation.*

Full-stack web development agency platform built with React, TypeScript, Tailwind CSS, Express, and Netlify Functions.

## Architecture Overview

- **Frontend (`src/`)**: Royal Emerald Luxury design system (`Cinzel` display + `Plus Jakarta Sans` UI + `JetBrains Mono` tabular figures), responsive 320px–1440px layouts, public agency showcase, customer portal, project submission flow, and private admin studio.
- **Backend (`server.ts`)**: Express API with `scrypt` salted password hashing, HMAC-SHA256 Bearer session tokens, strict role verification, input sanitization, rate limiting, and atomic JSON persistence (`data/studio-db.json`).
- **Netlify Functions (`netlify/functions/`)**: Ready-to-deploy serverless functions (`submit-project.ts`, `send-contact.ts`) using the Resend Email API.

## Environment Variables

Copy `.env.example` to `.env` (or configure in Netlify / AI Studio Secrets):

- `STUDIO_OWNER_EMAIL` — Email address where project submissions and contact inquiries are delivered.
- `ADMIN_PASSCODE` — Private passcode for unlocking the Studio Admin Dashboard. (If unset in preview, the Admin login modal provides a one-time setup form to claim a passcode securely.)
- `SESSION_SECRET` — HMAC signing key for session tokens (auto-generates a random key per boot if omitted).
- `RESEND_API_KEY` — Your Resend API key (`re_...`) for automated HTML email notifications.
- `RESEND_FROM_EMAIL` — Verified sender address in Resend (e.g. `DREAM WEB Studio <studio@yourdomain.com>`).

## Enabling Google Sign-In & Firebase (Optional)

If you want to connect Firebase Authentication (Google Sign-In) and Cloud Firestore in your own Firebase project:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Google**, add your production domain to **Authorized domains**, and set your support email.
3. Enable **Cloud Firestore** and create collections: `users`, `projects`, `messages`, `portfolio`, `siteSettings`, and `notifications`.
4. Add your web app's Firebase config keys as `VITE_FIREBASE_*` environment variables and wire the Firebase Auth/Firestore client SDK using `signInWithPopup` with `GoogleAuthProvider`.

## Deploying to Netlify

1. Push this repository to GitHub or connect it in Netlify.
2. Build command: `npm run build` | Publish directory: `dist` | Functions directory: `netlify/functions`.
3. Add `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `STUDIO_OWNER_EMAIL` under **Site configuration → Environment variables**.
