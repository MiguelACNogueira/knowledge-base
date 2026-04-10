import { useState, useEffect } from 'react'
import { getArticles } from '@/lib/firestore'
import type { Category } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MarkdownEditor } from './MarkdownEditor'
import { TagAutocomplete } from './TagAutocomplete'
import { cn } from '@/lib/utils'

export interface ArticleFormValues {
  title: string
  summary: string
  content: string
  category: string
  tags: string[]
  author: string
  isPinned: boolean
}

interface ArticleFormProps {
  initial?: Partial<ArticleFormValues>
  categories: Category[]
  onSubmit: (values: ArticleFormValues) => Promise<void>
  submitLabel: string
  onCancel: () => void
}

const empty: ArticleFormValues = {
  title: '',
  summary: '',
  content: '',
  category: '',
  tags: [],
  author: '',
  isPinned: false,
}

export function ArticleForm({ initial, categories, onSubmit, submitLabel, onCancel }: ArticleFormProps) {
  const [values, setValues] = useState<ArticleFormValues>({ ...empty, ...initial })
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof ArticleFormValues, string>>>({})
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([])

  useEffect(() => {
    getArticles().then((articles) => {
      const all = [...new Set(articles.flatMap((a) => a.tags))].sort()
      setTagSuggestions(all)
    })
  }, [])

  function set<K extends keyof ArticleFormValues>(key: K, val: ArticleFormValues[K]) {
    setValues((v) => ({ ...v, [key]: val }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate(): boolean {
    const errs: typeof errors = {}
    if (!values.title.trim()) errs.title = 'Title is required'
    if (!values.summary.trim()) errs.summary = 'Summary is required'
    else if (values.summary.length > 200) errs.summary = 'Summary must be 200 characters or less'
    if (!values.content.trim()) errs.content = 'Content is required'
    if (!values.category) errs.category = 'Category is required'
    if (!values.author.trim()) errs.author = 'Author is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await onSubmit(values)
    } finally {
      setSaving(false)
    }
  }

  const summaryOver = values.summary.length > 200

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div className="space-y-1.5">
        <Label htmlFor="title">
          Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          value={values.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Article title"
          className={cn(errors.title && 'border-destructive')}
        />
        {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
      </div>

      {/* Summary */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="summary">
            Summary <span className="text-destructive">*</span>
          </Label>
          <span className={cn('text-xs tabular-nums', summaryOver ? 'text-destructive font-medium' : 'text-muted-foreground')}>
            {values.summary.length}/200
          </span>
        </div>
        <Input
          id="summary"
          value={values.summary}
          onChange={(e) => set('summary', e.target.value)}
          placeholder="One-line description (max 200 chars)"
          className={cn(errors.summary && 'border-destructive')}
        />
        {errors.summary && <p className="text-xs text-destructive">{errors.summary}</p>}
      </div>

      {/* Category + Author */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>
            Category <span className="text-destructive">*</span>
          </Label>
          <Select value={values.category} onValueChange={(v) => set('category', v)}>
            <SelectTrigger className={cn(errors.category && 'border-destructive')}>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="author">
            Author <span className="text-destructive">*</span>
          </Label>
          <Input
            id="author"
            value={values.author}
            onChange={(e) => set('author', e.target.value)}
            placeholder="Your name"
            className={cn(errors.author && 'border-destructive')}
          />
          {errors.author && <p className="text-xs text-destructive">{errors.author}</p>}
        </div>
      </div>

      {/* Tags with autocomplete */}
      <div className="space-y-1.5">
        <Label>Tags</Label>
        <TagAutocomplete
          value={values.tags}
          onChange={(t) => set('tags', t)}
          suggestions={tagSuggestions}
        />
        <p className="text-xs text-muted-foreground">Press Enter or comma to add · click a suggestion to select</p>
      </div>

      {/* Pinned toggle */}
      <div className="flex items-center gap-3">
        <Switch
          id="pinned"
          checked={values.isPinned}
          onCheckedChange={(v) => set('isPinned', v)}
        />
        <Label htmlFor="pinned" className="cursor-pointer">Pin this article</Label>
      </div>

      {/* Markdown editor — split pane */}
      <div className="space-y-1.5">
        <Label>
          Content (Markdown) <span className="text-destructive">*</span>
        </Label>
        <MarkdownEditor
          value={values.content}
          onChange={(v) => set('content', v)}
          error={errors.content}
        />
        {errors.content && <p className="text-xs text-destructive">{errors.content}</p>}
      </div>

      {/* Form actions */}
      <div className="flex justify-end gap-3 pt-2 border-t border-border">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
