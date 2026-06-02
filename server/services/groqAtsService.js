const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODELS = ['llama-3.1-8b-instant'];

function getModelCandidates() {
  if (process.env.GROQ_MODEL?.trim()) {
    return process.env.GROQ_MODEL
      .split(',')
      .map((model) => model.trim())
      .filter(Boolean);
  }

  return DEFAULT_GROQ_MODELS;
}

/**
 * Score resume against job description using Groq API
 * @param {string} resumeText - Plain text extracted from resume
 * @param {string} jdText - Plain text extracted from job description
 * @returns {Promise<Object>} Structured ATS scoring response
 */
async function scoreResumeWithGroq(resumeText, jdText) {
  if (!resumeText?.trim() || !jdText?.trim()) {
    throw new Error('Both resume and JD text are required');
  }

  const apiKey = process.env.GROQ_API_KEY || process.env.GROQ_KEY;
  if (!apiKey) {
    throw new Error('Groq API key is missing. Add GROQ_API_KEY to server/.env');
  }

  const prompt = `You are an expert ATS (Applicant Tracking System) and recruitment specialist. Compare the resume against the job description.

Return ONLY a valid JSON object. Do not include markdown, code fences, comments, or extra text.

RESUME TEXT:
---
${resumeText.trim()}
---

JOB DESCRIPTION TEXT:
---
${jdText.trim()}
---

JSON schema:
{
  "ats_score": <number 0-100>,
  "matched_skills": ["<skill from resume that matches JD>"],
  "missing_skills": ["<skill required by JD but missing from resume>"],
  "suggestions": [
    {
      "title": "<suggestion title>",
      "description": "<specific resume improvement>",
      "priority": "high|medium|low"
    }
  ]
}

IMPORTANT INSTRUCTIONS:
1. Be objective and fair in scoring
2. Consider both hard skills (technical) and soft skills
3. Account for years of experience
4. Look for role-specific keywords and responsibilities
5. Score should be 0-100 where 75+ is strong, 60-74 is good, 40-59 is fair, below 40 is needs work
6. Include 3-8 practical suggestions`;

  try {
    const responseText = await generateWithGroq(apiKey, prompt);

    const scoreData = parseGroqJson(responseText);
    normalizeAtsResponse(scoreData);
    validateAtsResponse(scoreData);

    return {
      success: true,
      data: scoreData,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Groq ATS Scoring Error:', error);
    throw new Error(`ATS Scoring failed: ${formatGroqError(error)}`);
  }
}

async function generateWithGroq(apiKey, prompt) {
  let lastError;

  for (const modelName of getModelCandidates()) {
    try {
      return await requestGroqCompletion(apiKey, modelName, prompt, true);
    } catch (error) {
      if (error.status === 400 && error.message.toLowerCase().includes('response_format')) {
        try {
          return await requestGroqCompletion(apiKey, modelName, prompt, false);
        } catch (fallbackError) {
          error = fallbackError;
        }
      }

      lastError = error;
      console.error(`Groq model ${modelName} failed:`, error.message);

      if (error.status !== 404) {
        throw error;
      }
    }
  }

  throw lastError || new Error('No Groq model candidates were available');
}

async function requestGroqCompletion(apiKey, modelName, prompt, useJsonMode) {
  const body = {
    model: modelName,
    messages: [
      {
        role: 'system',
        content: 'Return only valid JSON. Do not include markdown, code fences, comments, or extra text.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.2
  };

  if (useJsonMode) {
    body.response_format = { type: 'json_object' };
  }

  const response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || response.statusText;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  const responseText = payload?.choices?.[0]?.message?.content;
  if (!responseText) {
    throw new Error('Groq response did not include message content');
  }

  return responseText;
}

function formatGroqError(error) {
  const message = error?.message || String(error);

  if (error?.status === 429 || message.includes('rate limit') || message.includes('Rate limit')) {
    return 'Groq API rate limit exceeded for this API key. Wait for the limit to reset or use another valid Groq API key.';
  }

  if (error?.status === 400) {
    return `Groq request is invalid. Check GROQ_MODEL and request payload. Original error: ${message}`;
  }

  if (error?.status === 401 || message.includes('Invalid API Key') || message.includes('invalid api key')) {
    return 'Groq API key is invalid. Check GROQ_API_KEY in server/.env.';
  }

  if (error?.status === 403 || message.includes('permission')) {
    return 'Groq API key does not have permission for the selected model.';
  }

  if (error?.status === 404 || message.includes('not found')) {
    return `Groq model not found. Set GROQ_MODEL=llama-3.1-8b-instant in server/.env or choose a model available for this API key. Original error: ${message}`;
  }

  return message;
}

function parseGroqJson(responseText) {
  try {
    return JSON.parse(responseText);
  } catch {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('Failed to parse Groq response:', responseText);
      throw new Error('No JSON found in Groq response');
    }

    try {
      return JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error('Failed to parse Groq response:', responseText);
      throw new Error(`Failed to parse ATS scoring response: ${parseError.message}`);
    }
  }
}

function normalizeAtsResponse(data) {
  data.ats_score = Math.max(0, Math.min(100, Math.round(Number(data.ats_score) || 0)));
  data.matched_skills = Array.isArray(data.matched_skills) ? data.matched_skills.map(String) : [];
  data.missing_skills = Array.isArray(data.missing_skills) ? data.missing_skills.map(String) : [];
  data.suggestions = Array.isArray(data.suggestions)
    ? data.suggestions.map((suggestion) => {
        if (typeof suggestion === 'string') {
          return {
            title: 'Improve resume alignment',
            description: suggestion,
            priority: 'medium'
          };
        }

        return {
          title: String(suggestion?.title || 'Improve resume alignment'),
          description: String(suggestion?.description || suggestion?.msg || ''),
          priority: ['high', 'medium', 'low'].includes(suggestion?.priority) ? suggestion.priority : 'medium'
        };
      }).filter((suggestion) => suggestion.description.trim())
    : [];
}

/**
 * Validate the structure of ATS response from Groq
 */
function validateAtsResponse(data) {
  const required = ['ats_score', 'matched_skills', 'missing_skills', 'suggestions'];

  for (const field of required) {
    if (!(field in data)) {
      throw new Error(`Missing required field in response: ${field}`);
    }
  }

  if (typeof data.ats_score !== 'number' || data.ats_score < 0 || data.ats_score > 100) {
    throw new Error('Invalid ats_score: must be a number between 0-100');
  }

  if (!Array.isArray(data.matched_skills)) {
    throw new Error('matched_skills must be an array');
  }

  if (!Array.isArray(data.missing_skills)) {
    throw new Error('missing_skills must be an array');
  }

  if (!Array.isArray(data.suggestions)) {
    throw new Error('suggestions must be an array');
  }
}

module.exports = {
  scoreResumeWithGroq
};
