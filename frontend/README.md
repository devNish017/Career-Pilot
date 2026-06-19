# CareerPilot

CareerPilot is a career management web application for resume analysis, ATS scoring, job matching, and application tracking. It pairs a React frontend with an Express and MongoDB backend so users can manage their career search from one place.

## Features

- User authentication with JWT-based protected routes
- Resume upload and parsing workflow
- ATS resume scoring against a selected job description
- Job search and matching tools
- Application tracking and ranking views
- Responsive interface built with reusable UI components

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Vitest

### Backend

- Node.js
- Express
- MongoDB with Mongoose
- JSON Web Tokens
- Groq API for resume scoring

## Project Structure

```text
Proj-CareerPilot/
+-- career-compass-pro/   # Frontend application
`-- server/               # Backend API
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB running locally or a MongoDB connection string
- Groq API key for ATS scoring
- RapidAPI key for job search, if using the job search feature

### Backend Setup

```sh
cd ../server
npm install
```

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/careerpilot
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.1-8b-instant
```

Start the API server:

```sh
npm start
```

The backend runs on `http://localhost:5000` by default.

### Frontend Setup

From the `career-compass-pro` directory:

```sh
npm install
```

Create or update `.env`:

```env
VITE_API_URL=http://localhost:5000
VITE_RAPIDAPI_KEY=your_rapidapi_key
```

Start the development server:

```sh
npm run dev
```

## Available Scripts

Run these commands from the `career-compass-pro` directory:

```sh
npm run dev        # Start the Vite development server
npm run build      # Build the production frontend
npm run preview    # Preview the production build locally
npm run lint       # Run ESLint
npm run test       # Run tests once
npm run test:watch # Run tests in watch mode
```

Run these commands from the `server` directory:

```sh
npm start # Start the backend API
npm run dev # Start the backend API in development mode
```

## Deployment

Build the frontend with `npm run build` and deploy the `dist` directory to a static hosting provider. Deploy the backend API separately on a Node.js hosting platform, then set `VITE_API_URL` to the deployed API URL before building the frontend.

Make sure production environment variables are configured for MongoDB, JWT signing, Groq, and any third-party job search API credentials.
