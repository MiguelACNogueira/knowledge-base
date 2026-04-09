import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { format } from 'date-fns'
import { ArrowLeft, Pin, Pencil, Trash2, Eye, CalendarDays, User, Tag } from 'lucide-react'
import { getArticle, getCategories, incrementViewCount, deleteArticle } from '@/lib/firestore'
import type { Article, Category } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogTitle, AlertDialogDescription, AlertDialogFooter,
  AlertDialogAction, AlertDialogCancel,
} from '@/components/ui/alert-dialog'

export function ArticleDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [article, setArticle] = useState<Article | null>(null)
  const [categories, setCategories] = useState<Record<string, Category>>({})
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    Promise.all([getArticle(id), getCategories()])
      .then(([art, cats]) => {
        if (!art) {
          setNotFound(true)
          return
        }
        setArticle(art)
        setCategories(Object.fromEntries(cats.map((c) => [c.id, c])))
        incrementViewCount(id).catch(() => {})
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading article…</div>
      </div>
    )
  }

  if (notFound || !article) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">Article not found.</p>
        <Button variant="outline" size="sm" onClick={() => navigate('/articles')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Articles
        </Button>
      </div>
    )
  }

  const category = categories[article.category]
  const createdDate = article.createdAt ? format(article.createdAt.toDate(), 'MMM d, yyyy') : '—'
  const updatedDate = article.updatedAt ? format(article.updatedAt.toDate(), 'MMM d, yyyy') : '—'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/articles')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Articles
        </Button>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={() => navigate(`/articles/${article.id}/edit`)}>
            <Pencil className="h-4 w-4 mr-1" /> Edit
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="destructive">
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete article?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete "{article.title}". This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={async () => {
                    await deleteArticle(article.id)
                    navigate('/articles')
                  }}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          {article.isPinned && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Pin className="h-3.5 w-3.5 rotate-45" /> Pinned
            </span>
          )}
          {category && (
            <span className="text-sm text-muted-foreground">
              {category.icon} {category.name}
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold leading-tight">{article.title}</h1>

        <p className="text-muted-foreground text-base">{article.summary}</p>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" /> {article.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" /> Created {createdDate}
          </span>
          {createdDate !== updatedDate && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" /> Updated {updatedDate}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5" /> {article.viewCount.toLocaleString()} views
          </span>
        </div>

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="h-3.5 w-3.5 text-muted-foreground" />
            {article.tags.map((tag) => (
              <button
                key={tag}
                onClick={() => navigate(`/articles?tag=${tag}`)}
                className="focus:outline-none"
              >
                <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/60">
                  {tag}
                </Badge>
              </button>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Markdown content */}
      <div className="prose prose-slate max-w-none
        prose-headings:font-semibold prose-headings:tracking-tight
        prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
        prose-h2:mt-8 prose-h3:mt-6
        prose-p:text-foreground prose-p:leading-7
        prose-a:text-primary prose-a:no-underline hover:prose-a:underline
        prose-strong:text-foreground
        prose-code:text-foreground prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
        prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-pre:rounded-lg prose-pre:p-0 prose-pre:overflow-hidden
        prose-pre:code:bg-transparent prose-pre:code:px-4 prose-pre:code:py-4 prose-pre:code:block prose-pre:code:overflow-x-auto
        prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground
        prose-table:text-sm
        prose-th:text-foreground prose-th:font-semibold prose-th:bg-muted
        prose-td:text-foreground
        prose-img:rounded-lg
        prose-li:text-foreground prose-li:marker:text-muted-foreground">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
          {article.content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
