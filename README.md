# AI Personality Analysis SaaS

A full-stack MERN (MongoDB, Express, React, Node.js) application that leverages Google Gemini and Qdrant Vector Database to perform RAG-based (Retrieval-Augmented Generation) personality analysis on uploaded documents.

## Features
- **Authentication**: Secure JWT-based User Authentication.
- **Document Upload**: Upload PDF and TXT files for analysis.
- **Vector Search**: Embeds document chunks using Google Gemini (`gemini-embedding-001`) and stores them in Qdrant for fast semantic retrieval.
- **RAG Chat**: Ask questions about the uploaded document and receive a structured personality analysis using Google Gemini (`gemini-2.5-flash`).
- **Modern UI**: Built with Next.js App Router, Tailwind CSS, and Framer Motion.

## Tech Stack
- **Frontend**: Next.js (React), Tailwind CSS, Zustand, React Query, Axios, Lucide React.
- **Backend**: Node.js, Express.js, TypeScript, Mongoose, Multer, PDF-Parse.
- **Database**: MongoDB (Metadata), Qdrant (Vectors).
- **AI**: Google Gemini API.

## Installation & Local Setup

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or MongoDB Atlas)
- Qdrant (Cloud or Local Docker)
- Google Gemini API Key

### 2. Environment Variables
Create a `.env` file in the `server` directory and add the following:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/rag_personality
JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_gemini_api_key
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_api_key
```

Create a `.env.local` file in the `client` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Run Locally
**Terminal 1 (Backend):**
```bash
cd server
npm install
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

### 4. Docker Compose
You can run the entire stack (including MongoDB) using Docker Compose:
```bash
docker-compose up --build
```
*Note: Make sure to provide your GEMINI_API_KEY and QDRANT details as environment variables when running Docker Compose.*
