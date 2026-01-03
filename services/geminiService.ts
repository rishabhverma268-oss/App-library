
import { GoogleGenAI, Type } from "@google/genai";
import { JobAnalysisResult, UserProfile, JobData } from "../types";

export const analyzeJobAndTailorResume = async (
  userProfile: UserProfile,
  jobData: JobData
): Promise<JobAnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const textPrompt = `
    Act as a world-class executive resume writer and career strategist. 
    Your goal is to synthesize the candidate's entire professional history into a high-impact, ATS-optimized document.

    RESOURCES:
    - CANDIDATE LINKEDIN: ${userProfile.profileUrl || 'N/A'}
    - CANDIDATE RESUME/TEXT: ${userProfile.experience}
    - TARGET ROLE: ${jobData.title} at ${jobData.company}
    - ROLE DESCRIPTION: ${jobData.description}

    CRITICAL INSTRUCTIONS:
    1. PERSONA: Write with the authority of a professional resume writer. Use strong action verbs, quantifiable metrics (e.g., "Increased ROI by 20%"), and strategic keywords.
    2. DEPTH: Do NOT truncate. Capture the COMPLETE work experience. If the history is extensive, generate a 2-page layout. Ensure it is "ready to ship."
    3. NETWORKING: Find 3 REAL LinkedIn profiles of industry peers, external executive recruiters, or mentors who are NOT from ${jobData.company}. Search for people at competing firms or top-tier agencies in the same industry.
    4. HIGHLIGHTS: Provide a list of "key improvements" you made (e.g., "Enhanced the Summary to focus on Cloud Architecture").

    TASKS:
    - Consolidated Fit Analysis.
    - Salary Range Estimate.
    - Match Score (0-100) & Recommendation.
    - Skills Audit (Matched vs Gaps).
    - TAILORED HTML RESUME: Professional, clean, 1-2 pages as needed. Use standard web fonts (Arial/Times). 
    - KEY IMPROVEMENTS: Array of changes made for comparison.
    - EXTERNAL NETWORKING: 3 people NOT at ${jobData.company} with profile links and outreach templates.
  `;

  const parts: any[] = [{ text: textPrompt }];

  if (userProfile.resumeFileData) {
    parts.push({
      inlineData: {
        data: userProfile.resumeFileData.data,
        mimeType: userProfile.resumeFileData.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: { parts },
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchScore: { type: Type.NUMBER },
          recommendation: { type: Type.STRING },
          summary: { type: Type.STRING },
          topMatches: { type: Type.ARRAY, items: { type: Type.STRING } },
          keyGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
          skillsAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                status: { type: Type.STRING },
                details: { type: Type.STRING }
              }
            }
          },
          salaryRange: {
            type: Type.OBJECT,
            properties: {
              min: { type: Type.STRING },
              max: { type: Type.STRING },
              currency: { type: Type.STRING },
              notes: { type: Type.STRING }
            }
          },
          tailoredResume: { type: Type.STRING },
          keyImprovements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                change: { type: Type.STRING },
                impact: { type: Type.STRING }
              }
            }
          },
          networkingSuggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING },
                profileLink: { type: Type.STRING },
                reason: { type: Type.STRING },
                template: { type: Type.STRING }
              }
            }
          }
        },
        required: ["matchScore", "tailoredResume", "keyImprovements", "networkingSuggestions"]
      }
    }
  });

  return JSON.parse(response.text) as JobAnalysisResult;
};
