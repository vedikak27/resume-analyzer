'use client'

import { useState } from 'react'
import { AnalyzerForm } from '@/components/analyzer-form'
import { Results } from '@/components/results'
import { ScanSearch, Sparkles, Target, Zap } from 'lucide-react'
import type { AnalysisResult } from '@/lib/types'

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result.split(',')[1] ?? '')
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function Page() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)

  async function handleAnalyze(file: File, jobDescription: string) {
    setLoading(true)
    setError(null)
    try {
      const data = await fileToBase64(file)
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file: { data, mediaType: file.type, filename: file.name },
          jobDescription,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Something went wrong.')
      setResult(json.analysis as AnalysisResult)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to analyze resume.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-16">
        <header className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            AI-powered ATS analysis
          </span>
          <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Beat the bots. Land the interview.
          </h1>
          <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
            Upload your resume and a target job description. ResumeFit scores how
            well you match, flags missing keywords, and tells you exactly what to fix.
          </p>
        </header>

        {!result && (
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { icon: Target, title: 'ATS match score', desc: 'See your 0–100 fit' },
              { icon: ScanSearch, title: 'Keyword gaps', desc: 'Spot what is missing' },
              { icon: Zap, title: 'Fix-it tips', desc: 'Actionable rewrites' },
            ].map((f) => (
              <div
                key={f.title}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-4"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
                  <f.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{f.title}</p>
                  <p className="text-xs text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mx-auto mt-8 max-w-3xl">
          {result ? (
            <Results result={result} onReset={() => setResult(null)} />
          ) : (
            <AnalyzerForm onAnalyze={handleAnalyze} loading={loading} error={error} />
          )}
        </div>

        <footer className="mt-16 text-center text-xs text-muted-foreground">
          Your resume is analyzed in real time and never stored.
        </footer>
      </div>
    </main>
  )
}
