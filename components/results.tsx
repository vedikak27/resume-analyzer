'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CircleSlash,
  Lightbulb,
  TriangleAlert,
} from 'lucide-react'
import { ScoreGauge } from './score-gauge'
import type { AnalysisResult, Importance, SectionStatus } from '@/lib/types'

const importanceStyles: Record<Importance, string> = {
  critical: 'border-destructive/30 bg-destructive/10 text-destructive',
  high: 'border-chart-3/40 bg-chart-3/10 text-foreground',
  medium: 'border-border bg-muted text-muted-foreground',
}

const statusConfig: Record<
  SectionStatus,
  { label: string; className: string; icon: typeof Check }
> = {
  strong: {
    label: 'Strong',
    className: 'text-chart-2',
    icon: Check,
  },
  'needs-work': {
    label: 'Needs work',
    className: 'text-chart-3',
    icon: TriangleAlert,
  },
  missing: {
    label: 'Missing',
    className: 'text-destructive',
    icon: CircleSlash,
  },
}

interface ResultsProps {
  result: AnalysisResult
  onReset: () => void
}

export function Results({ result, onReset }: ResultsProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-balance text-2xl font-semibold tracking-tight text-foreground">
            Analysis results
          </h2>
          <p className="text-sm text-muted-foreground">
            Matched against{' '}
            <span className="font-medium text-foreground">{result.detectedRole}</span>
          </p>
        </div>
        <Button variant="outline" onClick={onReset} className="shrink-0 bg-transparent">
          <ArrowLeft className="size-4" />
          New analysis
        </Button>
      </div>

      {/* Score + summary */}
      <Card>
        <CardContent className="flex flex-col items-center gap-6 pt-6 sm:flex-row sm:items-center">
          <ScoreGauge score={result.matchScore} />
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              ATS match score
            </h3>
            <p className="mt-2 text-pretty leading-relaxed text-foreground">
              {result.scoreSummary}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Matched keywords */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Check className="size-4 text-chart-2" />
              Matched keywords
              <Badge variant="secondary" className="ml-auto">
                {result.matchedKeywords.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result.matchedKeywords.length ? (
              <div className="flex flex-wrap gap-2">
                {result.matchedKeywords.map((k) => (
                  <span
                    key={k}
                    className="rounded-full border border-chart-2/30 bg-chart-2/10 px-3 py-1 text-xs font-medium text-foreground"
                  >
                    {k}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No strong keyword overlap detected.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Missing keywords */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="size-4 text-chart-4" />
              Missing keywords
              <Badge variant="secondary" className="ml-auto">
                {result.missingKeywords.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result.missingKeywords.length ? (
              <ul className="flex flex-col gap-2">
                {result.missingKeywords.map((m) => (
                  <li
                    key={m.keyword}
                    className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2"
                  >
                    <span className="text-sm font-medium text-foreground">
                      {m.keyword}
                    </span>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${importanceStyles[m.importance]}`}
                    >
                      {m.importance}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Great — no critical keywords are missing.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Section feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Section feedback</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col divide-y divide-border">
            {result.sectionFeedback.map((s) => {
              const cfg = statusConfig[s.status]
              const Icon = cfg.icon
              return (
                <li key={s.section} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <Icon className={`mt-0.5 size-4 shrink-0 ${cfg.className}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {s.section}
                      </span>
                      <span className={`text-xs font-medium ${cfg.className}`}>
                        {cfg.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      {s.comment}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>

      {/* Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lightbulb className="size-4 text-primary" />
            Improvement suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="flex flex-col gap-3">
            {result.suggestions.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {i + 1}
                </span>
                <p className="text-sm leading-relaxed text-foreground">{s}</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
