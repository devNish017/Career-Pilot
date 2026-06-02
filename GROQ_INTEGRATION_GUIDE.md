# Groq ATS Integration Guide

The ATS scoring flow now uses Groq's OpenAI-compatible chat completions API.

## Environment

Add this to `server/.env`:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

`GROQ_MODEL` is optional. If it is not set, the backend uses `llama-3.1-8b-instant`.

## Main Files

- `server/services/groqAtsService.js` - Groq ATS scoring service
- `server/routes/atsScore.js` - Protected scoring route
- `career-compass-pro/src/lib/groqAtsAPI.ts` - Frontend API helper
- `career-compass-pro/src/pages/ResumeUpload.tsx` - Resume/JD upload flow

Older Gemini-named helper files still re-export the Groq implementation so existing imports do not break.

## Quick Test

From the backend folder:

```bash
node test_gemini.js
```

The test file name is kept for compatibility, but it calls Groq internally.
