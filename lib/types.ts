export type Importance = 'critical' | 'high' | 'medium'

export type SectionStatus = 'strong' | 'needs-work' | 'missing'

export interface MissingKeyword {
  keyword: string
  importance: Importance
}

export interface SectionFeedback {
  section: string
  status: SectionStatus
  comment: string
}

export interface AnalysisResult {
  matchScore: number
  scoreSummary: string
  detectedRole: string
  matchedKeywords: string[]
  missingKeywords: MissingKeyword[]
  sectionFeedback: SectionFeedback[]
  suggestions: string[]
}
