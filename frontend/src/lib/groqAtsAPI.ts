import { apiUrl } from './api';

export interface GroqAtsResponse {
  success: boolean;
  data: {
    ats_score: number;
    matched_skills: string[];
    missing_skills: string[];
    matched_keywords?: string[];
    suggestions: Array<{
      title: string;
      description: string;
      priority: 'high' | 'medium' | 'low';
    }>;
    experience_match?: {
      resume_years: number;
      jd_required_years: number;
      match_percentage: number;
    };
    education_match?: {
      resume_education: string;
      jd_required_education: string;
      match: boolean;
    };
    strengths?: string[];
    weaknesses?: string[];
    final_assessment?: string;
  };
  timestamp: string;
}

/**
 * Score resume against job description using Groq API
 * @param resumeText - Plain text extracted from resume
 * @param jdText - Plain text extracted from job description
 * @param token - JWT auth token
 * @returns Structured ATS scoring response from Groq
 */
export async function scoreResumeWithGroqAPI(
  resumeText: string,
  jdText: string,
  token: string
): Promise<GroqAtsResponse> {
  if (!resumeText?.trim() || !jdText?.trim()) {
    throw new Error('Both resume and JD text are required');
  }

  try {
    const response = await fetch(apiUrl('/api/ats-score'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify({
        resumeText: resumeText.trim(),
        jdText: jdText.trim()
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || errorData.msg || `API Error: ${response.status}`
      );
    }

    const result: GroqAtsResponse = await response.json();
    return result;
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? error.message
        : 'Failed to score resume with Groq API'
    );
  }
}

/**
 * Convert Groq ATS response to legacy analysis format for backward compatibility
 */
export function groqResponseToAnalysisFormat(groqData: GroqAtsResponse['data']) {
  return {
    score: groqData.ats_score,
    matched: groqData.matched_skills,
    missing: groqData.missing_skills,
    matchedCount: groqData.matched_skills.length,
    missingCount: groqData.missing_skills.length,
    jdTotal: groqData.matched_skills.length + groqData.missing_skills.length,
    suggestions: groqData.suggestions.map(s => ({
      category: s.title,
      msg: s.description,
      priority: s.priority
    })),
    resumeSkills: {},
    jdSkills: {},
    sections: [],
    resumeLength: 0,
    contact: {
      email: false,
      phone: false,
      linkedin: false,
      github: false
    },
    formatIssues: []
  };
}
