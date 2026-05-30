# AI Tourist Companion Backend

A production-ready Node.js backend for an AI-based tourist companion mobile application. It uses Express.js, Sequelize with SQLite, JWT authentication, OTP email verification, Multer uploads, and direct Python integration through `python-shell`.

## Features

- User registration with OTP email verification
- JWT-based login and protected API routes
- Image upload and landmark recognition via Python MobileNet model
- Landmark lookup from SQLite database
- History tracking for recognized landmarks
- Text summarization, translation, and audio generation via Python
- Secure API with Helmet, CORS, rate limiting, and validation

## Project Structure

- `server.js` — entry point
- `app.js` — Express app configuration
- `src/config/db.js` — Sequelize SQLite setup
- `src/models/` — User, OTP, Landmark, History models
- `src/routes/` — API route definitions
- `src/controllers/` — request handlers
- `src/middleware/` — auth and upload middleware
- `src/services/` — OTP, email, AI Python integration
- `python_ai/` — Python scripts for prediction, summarization, translation, and TTS
- `uploads/` — stored user images
- `python_ai/model/` — trained MobileNet model location

## Requirements

- Node.js 18+
- Python 3.10+
- `pip` for Python dependencies

## Setup

1. Clone or copy the repository into `backend/`.
2. Create `.env` from `.env.example` and configure the SMTP/email settings.
3. Install Node.js dependencies:

```bash
cd backend
npm install
```

4. Install Python dependencies:

```bash
cd backend
python -m pip install -r requirements.txt
```

5. Add your trained MobileNet model to:

```bash
backend/python_ai/model/mobilenet_model.h5
```

6. Start the server:

```bash
npm start
```

## API Endpoints

### Authentication

- `POST /auth/register`
- `POST /auth/verify-otp`
- `POST /auth/resend-otp`
- `POST /auth/login`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

### User

- `GET /user/profile`
- `PUT /user/update`

### AI

- `POST /ai/recognize` (image upload)
- `POST /ai/summarize`
- `POST /ai/translate`
- `POST /ai/tts`

### History

- `POST /history`
- `GET /history/:userId`

## Notes

- API routes are protected with JWT tokens except auth routes.
- `uploads/` stores landmark images; `python_ai/output/` stores generated audio.
- Use the `Authorization: Bearer <token>` header for protected routes.
