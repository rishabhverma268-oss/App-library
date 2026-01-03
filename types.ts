
export interface SkillMatch {
  skill: string;
  status: 'matched' | 'missing' | 'partial';
  details?: string;
}

export interface NetworkingContact {
  name?: string;
  role: string;
  reason: string;
  template: string;
  profileLink?: string;
}

export interface ResumeImprovement {
  section: string;
  change: string;
  impact: string;
}

export interface JobAnalysisResult {
  matchScore: number;
  recommendation: 'strong_apply' | 'apply' | 'cautious_apply' | 'skip';
  summary: string;
  topMatches: string[];
  keyGaps: string[];
  skillsAnalysis: SkillMatch[];
  tailoredResume: string;
  keyImprovements: ResumeImprovement[];
  networkingSuggestions: NetworkingContact[];
  salaryRange?: {
    min: string;
    max: string;
    currency: string;
    notes: string;
  };
}

export interface UserProfile {
  fullName: string;
  experience: string;
  skills: string[];
  resumeText: string;
  profileUrl?: string;
  resumeFileData?: {
    data: string; // base64
    mimeType: string;
  };
}

export interface JobData {
  title: string;
  company: string;
  description: string;
  jobUrl?: string;
}
