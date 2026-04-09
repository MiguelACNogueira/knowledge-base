import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { format } from 'date-fns'
import { Pencil, Trash2, Eye, CalendarDays, User, Pin, PinOff } from 'lucide-react'
import { getArticle, getArticles, getCategories, incrementViewCount, deleteArticle, updateArticle } from '@/lib/firestore'
import type { Article, Category } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Breadcrumb } from '@/components/Breadcrumb'
import { TableOfContents, extractHeadings, slugify } from '@/components/TableOfContents'
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogTitle, AlertDialogDescription, AlertDialogFooter,
  AlertDialogAction, AlertDialogCancel,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'
import type { Components } from 'react-markdown'

// Custom heading renderers that inject id attributes for TOC anchor links
const headingComponents: Components = {
  h2: ({ children, ...props }) => {
    const text = String(children)
    return <h2 id={slugify(text)} {...props}>{children}</h2>
  },
  h3: ({ children, ...props }) => {
    const text = String(children)
    return <h3 id={slugify(text)} {...props}>{children}</h3>
  },
}

export function ArticleDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [article, setArticle] = useState<Article | null>(null)
  const [related, setRelated] = useState<Article[]>([])
  const [categoryMap, setCategoryMap] = useState<Record<string, Category>>({})
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [pinning, setPinning] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    Promise.all([getArticle(id), getCategories(), getArticles()])
      .then(([art, cats, allArticles]) => {
        if (!art) { setNotFound(true); return }
        setArticle(art)
        setCategoryMap(Object.fromEntries(cats.map((c) => [c.id, c])))
        setRelated(allArticles.filter((a) => a.category === art.category && a.id !== art.id).slice(0, 4))
        incrementViewCount(id).catch(() => {})
      })
      .finally(() => setLoading(false))
  }, [id])

  const tocItems = useMemo(() => article ? extractHeadings(article.content) : [], [article])

  async function togglePin() {
    if (!article) return
    setPinning(true)
    await updateArticle(article.id, { isPinned: !article.isPinned })
    setArticle((a) => a ? { ...a, isPinned: !a.isPinned } : a)
    setPinning(false)
  }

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
          Back to Articles
        </Button>
      </div>
    )
  }

  const category = categoryMap[article.category]
  const createdDate = article.createdAt ? format(article.createdAt.toDate(), 'MMM d, yyyy') : '—'
  const updatedDate = article.updatedAt ? format(article.updatedAt.toDate(), 'MMM d, yyyy') : '—'

  return (
    <div className="mx-auto max-w-6xl">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: category?.name ?? 'Articles', to: category ? `/articles?category=${category.id}` : '/articles' },
          { label: article.title },
        ]}
      />

      <div className="mt-6 flex gap-10">
        {/* ── Main content ── */}
        <div className="min-w-0 flex-1">
          {/* Header */}
          <div className="space-y-4">
            {/* Category badge + pin */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                {category && (
                  <Badge variant="secondary" className="text-xs">
                    {category.icon} {category.name}
                  </Badge>
                )}
                {article.isPinned && (
                  <Badge variant="outline" className="text-xs gap-1">
                    <Pin className="h-3 w-3" /> Pinned
                  </Badge>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={togglePin}
                  disabled={pinning}
                  className="gap-1.5"
                >
                  {article.isPinned
                    ? <><PinOff className="h-3.5 w-3.5" /> Unpin</>
                    : <><Pin className="h-3.5 w-3.5" /> Pin</>
                  }
                </Button>
                <Button size="sm" variant="outline" onClick={() => navigate(`/articles/${article.id}/edit`)}>
                  <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="destructive">
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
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
                        onClick={async () => { await deleteArticle(article.id); navigate('/articles') }}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>

            {/* Title + summary */}
            <h1 className="text-3xl font-bold leading-tight">{article.title}</h1>
            <p className="text-muted-foreground text-base leading-relaxed">{article.summary}</p>

            {/* Meta */}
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
              <div className="flex flex-wrap gap-1.5">
                {article.tags.map((tag) => (
                  <button key={tag} onClick={() => navigate(`/articles?tag=${tag}`)} className="focus:outline-none">
                    <Badge variant="outline" className="cursor-pointer hover:bg-accent transition-colors">
                      {tag}
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Separator className="my-6" />

          {/* TOC — mobile only (above content) */}
          {tocItems.length > 0 && (
            <div className="xl:hidden mb-6 rounded-lg border border-border bg-muted/30 p-4">
              <TableOfContents items={tocItems} />
            </div>
          )}

          {/* Markdown */}
          <div className={cn(
            'prose prose-slate max-w-none',
            'prose-headings:font-semibold prose-headings:tracking-tight',
            'prose-h2:text-xl prose-h3:text-lg prose-h2:mt-10 prose-h3:mt-6 prose-h2:scroll-mt-6 prose-h3:scroll-mt-6',
            'prose-p:text-foreground prose-p:leading-7',
            'prose-a:text-primary prose-a:no-underline hover:prose-a:underline',
            'prose-strong:text-foreground',
            'prose-code:text-foreground prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none',
            'prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-pre:rounded-lg prose-pre:p-0 prose-pre:overflow-hidden',
            'prose-pre:code:bg-transparent prose-pre:code:px-4 prose-pre:code:py-4 prose-pre:code:block prose-pre:code:overflow-x-auto',
            'prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground',
            'prose-table:text-sm prose-th:text-foreground prose-th:font-semibold prose-th:bg-muted prose-td:text-foreground',
            'prose-img:rounded-lg prose-li:text-foreground prose-li:marker:text-muted-foreground'
          )}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
              components={headingComponents}
            >
              {article.content}
            </ReactMarkdown>
          </div>

          {/* Related articles */}
          {related.length > 0 && (
            <div className="mt-12 space-y-4">
              <Separator />
              <h2 className="text-lg font-semibold mt-6">Related Articles</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {related.map((rel) => {
                  const relCat = categoryMap[rel.category]
                  return (
                    <button
                      key={rel.id}
                      onClick={() => navigate(`/articles/${rel.id}`)}
                      className="text-left rounded-lg border border-border p-4 hover:bg-muted/40 transition-colors space-y-1"
                    >
                      <p className="font-medium text-sm leading-snug">{rel.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{rel.summary}</p>
                      {relCat && (
                        <p className="text-xs text-muted-foreground">{relCat.icon} {relCat.name}</p>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── Sticky TOC sidebar — desktop only ── */}
        {tocItems.length > 0 && (
          <aside className="hidden xl:block w-56 shrink-0">
            <div className="sticky top-6">
              <TableOfContents items={tocItems} />
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
