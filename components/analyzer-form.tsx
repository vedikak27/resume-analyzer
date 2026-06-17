'use client'

import { useCallback, useRef, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { FileText, Loader2, Upload, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AnalyzerFormProps {
  onAnalyze: (file: File, jobDescription: string) => void
  loading: boolean
  error: string | null
}

export function AnalyzerForm({ onAnalyze, loading, error }: AnalyzerFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [jobDescription, setJobDescription] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback((files: FileList | null) => {
    const f = files?.[0]
    if (!f) return
    if (f.type !== 'application/pdf') return
    setFile(f)
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragActive(false)
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles],
  )

  const canSubmit = !!file && jobDescription.trim().length >= 20 && !loading

  return (
    <Card className="p-6 md:p-8">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (file && canSubmit) onAnalyze(file, jobDescription)
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="resume" className="text-sm font-medium">
            Resume (PDF)
          </Label>

          {!file ? (
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
              }}
              onDragOver={(e) => {
                e.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors',
                dragActive
                  ? 'border-primary bg-accent'
                  : 'border-border hover:border-primary/60 hover:bg-muted',
              )}
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Upload className="size-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-foreground">
                Drag & drop your resume here
              </span>
              <span className="text-xs text-muted-foreground">
                or click to browse — PDF up to 10MB
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <FileText className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(0)} KB
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setFile(null)}
                aria-label="Remove file"
              >
                <X className="size-4" />
              </Button>
            </div>
          )}

          <input
            ref={inputRef}
            id="resume"
            type="file"
            accept="application/pdf"
            className="sr-only"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="jd" className="text-sm font-medium">
            Target job description
          </Label>
          <Textarea
            id="jd"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job posting here — responsibilities, required skills, qualifications..."
            className="min-h-40 resize-y"
          />
          <p className="text-xs text-muted-foreground">
            {jobDescription.trim().length < 20
              ? 'Add at least a short job description to compare against.'
              : `${jobDescription.trim().split(/\s+/).length} words`}
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={!canSubmit} className="w-full">
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Analyzing resume...
            </>
          ) : (
            'Analyze match'
          )}
        </Button>
      </form>
    </Card>
  )
}
