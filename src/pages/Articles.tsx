import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import { Search, Pin, ArrowUpDown, ArrowUp, ArrowDown, FileText } from 'lucide-react'
import { getArticles, getCategories } from '@/lib/firestore'
import type { Article, Category } from '@/types'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

type SortField = 'updatedAt' | 'title'
type SortDir = 'asc' | 'desc'

function SortButton({
  label,
  field,
  current,
  dir,
  onSort,
}: {
  label: string
  field: SortField
  current: SortField
  dir: SortDir
  onSort: (f: SortField) => void
}) {
  const active = current === field
  const Icon = active ? (dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown
  return (
    <button
      onClick={() => onSort(field)}
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium',
        active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
      )}
    >
      {label}
      <Icon className="h-3 w-3" />
    </button>
  )
}

export function Articles() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [articles, setArticles] = useState<Article[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') ?? 'all')
  const [tagFilter, setTagFilter] = useState<string | null>(searchParams.get('tag') ?? null)
  const [sortField, setSortField] = useState<SortField>('updatedAt')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  useEffect(() => {
    Promise.all([getArticles(), getCategories()])
      .then(([arts, cats]) => {
        setArticles(arts)
        setCategories(cats)
      })
      .finally(() => setLoading(false))
  }, [])

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories]
  )

  const allTags = useMemo(
    () => Array.from(new Set(articles.flatMap((a) => a.tags))).sort(),
    [articles]
  )

  const filtered = useMemo(() => {
    let list = [...articles]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q)
      )
    }

    if (categoryFilter !== 'all') {
      list = list.filter((a) => a.category === categoryFilter)
    }

    if (tagFilter) {
      list = list.filter((a) => a.tags.includes(tagFilter))
    }

    list.sort((a, b) => {
      let cmp = 0
      if (sortField === 'title') {
        cmp = a.title.localeCompare(b.title)
      } else {
        const aTime = a.updatedAt?.toMillis() ?? 0
        const bTime = b.updatedAt?.toMillis() ?? 0
        cmp = aTime - bTime
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

    // Pinned always first
    list.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0))

    return list
  }, [articles, search, categoryFilter, tagFilter, sortField, sortDir])

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading articles…</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Articles</h1>
        <Button size="sm" onClick={() => navigate('/articles/new')}>
          New Article
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search articles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.icon} {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tag filter chips */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
              className="focus:outline-none"
            >
              <Badge
                variant={tagFilter === tag ? 'default' : 'secondary'}
                className="cursor-pointer"
              >
                {tag}
              </Badge>
            </button>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground w-full">
                <SortButton label="Title" field="title" current={sortField} dir={sortDir} onSort={handleSort} />
              </th>
              <th className="hidden md:table-cell px-4 py-3 text-left font-medium text-muted-foreground whitespace-nowrap">
                Category
              </th>
              <th className="hidden lg:table-cell px-4 py-3 text-left font-medium text-muted-foreground whitespace-nowrap">
                Author
              </th>
              <th className="hidden sm:table-cell px-4 py-3 text-left font-medium text-muted-foreground whitespace-nowrap">
                <SortButton label="Updated" field="updatedAt" current={sortField} dir={sortDir} onSort={handleSort} />
              </th>
              <th className="hidden xl:table-cell px-4 py-3 text-left font-medium text-muted-foreground">
                Tags
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-16 text-center text-muted-foreground">
                  <FileText className="mx-auto h-8 w-8 mb-3 opacity-30" />
                  <p>No articles found.</p>
                  {(search || categoryFilter !== 'all' || tagFilter) && (
                    <button
                      className="mt-2 text-sm text-primary hover:underline"
                      onClick={() => { setSearch(''); setCategoryFilter('all'); setTagFilter(null) }}
                    >
                      Clear filters
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filtered.map((article) => {
                const cat = categoryMap[article.category]
                const updatedDate = article.updatedAt
                  ? format(article.updatedAt.toDate(), 'MMM d, yyyy')
                  : '—'
                return (
                  <tr
                    key={article.id}
                    onClick={() => navigate(`/articles/${article.id}`)}
                    className="border-b border-border last:border-0 hover:bg-muted/30 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {article.isPinned && (
                          <Pin className="h-3.5 w-3.5 shrink-0 text-muted-foreground rotate-45" />
                        )}
                        <div>
                          <span className="font-medium">{article.title}</span>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1 hidden sm:block">
                            {article.summary}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden md:table-cell px-4 py-3 whitespace-nowrap">
                      {cat ? (
                        <span className="text-muted-foreground">
                          {cat.icon} {cat.name}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="hidden lg:table-cell px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {article.author}
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {updatedDate}
                    </td>
                    <td className="hidden xl:table-cell px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {article.tags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            onClick={(e) => { e.stopPropagation(); setTagFilter(tagFilter === tag ? null : tag) }}
                          >
                            <Badge
                              variant={tagFilter === tag ? 'default' : 'outline'}
                              className="cursor-pointer"
                            >
                              {tag}
                            </Badge>
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {filtered.length} article{filtered.length !== 1 ? 's' : ''}
          {(search || categoryFilter !== 'all' || tagFilter) ? ' matching filters' : ''}
        </p>
      )}
    </div>
  )
}
