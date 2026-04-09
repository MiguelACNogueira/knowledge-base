import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { Search, Pin, FileText, Tag } from 'lucide-react'
import { getArticles, getCategories } from '@/lib/firestore'
import type { Article, Category } from '@/types'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export function Home() {
  const navigate = useNavigate()
  const [articles, setArticles] = useState<Article[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    Promise.all([getArticles(), getCategories()])
      .then(([arts, cats]) => { setArticles(arts); setCategories(cats) })
      .finally(() => setLoading(false))
  }, [])

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories]
  )

  const pinned = useMemo(() => articles.filter((a) => a.isPinned), [articles])
  const recent = useMemo(
    () => [...articles].sort((a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0)).slice(0, 5),
    [articles]
  )

  const categoryStats = useMemo(() => {
    const counts: Record<string, number> = {}
    articles.forEach((a) => { counts[a.category] = (counts[a.category] ?? 0) + 1 })
    return categories.map((c) => ({ ...c, count: counts[c.id] ?? 0 }))
  }, [articles, categories])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (search.trim()) navigate(`/articles?search=${encodeURIComponent(search.trim())}`)
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading…</div>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Hero search */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Knowledge Base</h1>
        <p className="text-muted-foreground">Find answers, guides, and documentation across all teams.</p>
        <form onSubmit={handleSearch} className="relative mt-4 max-w-xl">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles…"
            className="pl-9 h-11 text-base"
          />
        </form>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total articles" value={articles.length} />
        <StatCard label="Categories" value={categories.length} />
        <StatCard label="Pinned" value={pinned.length} />
        <StatCard label="Total views" value={articles.reduce((s, a) => s + (a.viewCount ?? 0), 0)} />
      </div>

      {/* Pinned articles */}
      {pinned.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Pin className="h-4 w-4 rotate-45" /> Pinned
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pinned.map((a) => {
              const cat = categoryMap[a.category]
              return (
                <ArticleCard key={a.id} article={a} category={cat} onClick={() => navigate(`/articles/${a.id}`)} />
              )
            })}
          </div>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recently updated */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Recently Updated</h2>
          <div className="space-y-1">
            {recent.map((a) => {
              const cat = categoryMap[a.category]
              return (
                <button
                  key={a.id}
                  onClick={() => navigate(`/articles/${a.id}`)}
                  className="w-full flex items-start justify-between gap-3 rounded-md px-3 py-2.5 hover:bg-muted/50 transition-colors text-left"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{a.title}</p>
                    {cat && <p className="text-xs text-muted-foreground">{cat.icon} {cat.name}</p>}
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0 mt-0.5">
                    {a.updatedAt ? format(a.updatedAt.toDate(), 'MMM d') : ''}
                  </span>
                </button>
              )
            })}
          </div>
          <button
            onClick={() => navigate('/articles')}
            className="text-xs text-primary hover:underline"
          >
            View all articles →
          </button>
        </section>

        {/* Categories */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Tag className="h-4 w-4" /> Categories
          </h2>
          <div className="space-y-1">
            {categoryStats.map((cat) => (
              <button
                key={cat.id}
                onClick={() => navigate(`/articles?category=${cat.id}`)}
                className="w-full flex items-center justify-between gap-3 rounded-md px-3 py-2.5 hover:bg-muted/50 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg leading-none">{cat.icon}</span>
                  <div>
                    <p className="text-sm font-medium">{cat.name}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{cat.description}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0">{cat.count}</Badge>
              </button>
            ))}
          </div>
          <button
            onClick={() => navigate('/categories')}
            className="text-xs text-primary hover:underline"
          >
            Manage categories →
          </button>
        </section>
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-2xl font-bold">{value.toLocaleString()}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  )
}

function ArticleCard({ article, category, onClick }: { article: Article; category?: Category; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-left rounded-lg border border-border bg-card p-4 hover:bg-muted/30 transition-colors w-full space-y-2"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium leading-tight line-clamp-2">{article.title}</p>
        <FileText className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
      </div>
      <p className="text-xs text-muted-foreground line-clamp-2">{article.summary}</p>
      {category && <p className="text-xs text-muted-foreground">{category.icon} {category.name}</p>}
    </button>
  )
}
