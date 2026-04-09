import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { Eye, Pencil } from 'lucide-react'
import type { Category } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TagInput } from '@/components/TagInput'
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
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof ArticleFormValues, string>>>({})

  function set<K extends keyof ArticleFormValues>(key: K, val: ArticleFormValues[K]) {
    setValues((v) => ({ ...v, [key]: val }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate(): boolean {
    const errs: typeof errors = {}
    if (!values.title.trim()) errs.title = 'Title is required'
    if (!values.summary.trim()) errs.summary = 'Summary is required'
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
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
        <Label htmlFor="summary">Summary</Label>
        <Input
          id="summary"
          value={values.summary}
          onChange={(e) => set('summary', e.target.value)}
          placeholder="One-line description"
          className={cn(errors.summary && 'border-destructive')}
        />
        {errors.summary && <p className="text-xs text-destructive">{errors.summary}</p>}
      </div>

      {/* Category + Author row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Category</Label>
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
          <Label htmlFor="author">Author</Label>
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

      {/* Tags */}
      <div className="space-y-1.5">
        <Label>Tags</Label>
        <TagInput value={values.tags} onChange={(t) => set('tags', t)} />
        <p className="text-xs text-muted-foreground">Press Enter or comma to add a tag</p>
      </div>

      {/* Pinned */}
      <div className="flex items-center gap-3">
        <Switch
          id="pinned"
          checked={values.isPinned}
          onCheckedChange={(v) => set('isPinned', v)}
        />
        <Label htmlFor="pinned" className="cursor-pointer">Pin this article</Label>
      </div>

      {/* Content editor */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label>Content (Markdown)</Label>
          <button
            type="button"
            onClick={() => setPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {preview ? <><Pencil className="h-3.5 w-3.5" /> Edit</> : <><Eye className="h-3.5 w-3.5" /> Preview</>}
          </button>
        </div>

        {preview ? (
          <div className={cn(
            'min-h-[400px] rounded-md border border-input px-4 py-3 overflow-auto',
            'prose prose-slate max-w-none',
            'prose-headings:font-semibold prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:before:content-none prose-code:after:content-none',
            'prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-pre:rounded-lg prose-pre:p-0',
            'prose-pre:code:bg-transparent prose-pre:code:px-4 prose-pre:code:py-4 prose-pre:code:block'
          )}>
            {values.content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {values.content}
              </ReactMarkdown>
            ) : (
              <p className="text-muted-foreground italic">Nothing to preview yet.</p>
            )}
          </div>
        ) : (
          <Textarea
            value={values.content}
            onChange={(e) => set('content', e.target.value)}
            placeholder="Write your article in Markdown…"
            className={cn('min-h-[400px] font-mono text-sm', errors.content && 'border-destructive')}
          />
        )}
        {errors.content && <p className="text-xs text-destructive">{errors.content}</p>}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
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
