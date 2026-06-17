import { generateText, Output } from 'ai'
import * as z from 'zod'

export const maxDuration = 60

const analysisSchema = z.object({
  matchScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Overall ATS match score from 0 to 100'),
  scoreSummary: z
    .string()
    .describe('A one-to-two sentence explanation of the match score'),
  detectedRole: z
    .string()
    .describe('The job title / role inferred from the job description'),
  matchedKeywords: z
    .array(z.string())
    .describe('Important keywords/skills from the job description that ARE present in the resume'),
  missingKeywords: z
    .array(
      z.object({
        keyword: z.string(),
        importance: z
          .enum(['critical', 'high', 'medium'])
          .describe('How important this missing keyword is for the role'),
      }),
    )
    .describe('Important keywords/skills from the job description MISSING from the resume'),
  sectionFeedback: z
    .array(
      z.object({
        section: z
          .string()
          .describe('Resume section name, e.g. Summary, Experience, Skills'),
        status: z.enum(['strong', 'needs-work', 'missing']),
        comment: z.string().describe('Concise feedback for this section'),
      }),
    )
    .describe('Feedback broken down by resume section'),
  suggestions: z
    .array(z.string())
    .describe('Concrete, actionable improvement suggestions to raise the match score'),
})

export async function POST(req: Request) {
  try {
    const { file, jobDescription } = await req.json()

    if (!file?.data) {
      return Response.json({ error: 'No resume file provided.' }, { status: 400 })
    }
    if (!jobDescription || jobDescription.trim().length < 20) {
      return Response.json(
        { error: 'Please provide a more detailed job description.' },
        { status: 400 },
      )
    }

    const { output } = await generateText({
      model: 'anthropic/claude-sonnet-4.6',
      output: Output.object({ schema: analysisSchema }),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text:
                `You are an expert technical recruiter and ATS (Applicant Tracking System) specialist. ` +
                `Analyze the attached resume PDF against the following target job description. ` +
                `Identify keyword/skill overlap, ATS-relevant gaps, and give honest, specific feedback. ` +
                `Be rigorous: the match score should reflect true alignment with the role's must-have requirements.\n\n` +
                `TARGET JOB DESCRIPTION:\n${jobDescription}`,
            },
            {
              type: 'file',
              data: file.data,
              mediaType: file.mediaType || 'application/pdf',
              filename: file.filename || 'resume.pdf',
            },
          ],
        },
      ],
    })

    return Response.json({ analysis: output })
  } catch (err) {
    console.log('[v0] analyze error:', err instanceof Error ? err.message : err)
    return Response.json(
      { error: 'Failed to analyze the resume. Please try again.' },
      { status: 500 },
    )
  }
}
