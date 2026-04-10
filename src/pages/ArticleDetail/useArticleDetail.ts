import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getArticle, getArticles, getCategories, incrementViewCount, updateArticle } from '@/lib/firestore'
import { extractHeadings } from '@/components/TableOfContents'
import type { Article, Category } from '@/types'

export interface ArticleDetailState {
  article: Article | null
  related: Article[]
  categoryMap: Record<string, Category>
  loading: boolean
  notFound: boolean
  pinning: boolean
  tocItems: ReturnType<typeof extractHeadings>
  togglePin: () => Promise<void>
}

export function useArticleDetail(): ArticleDetailState {
  const { id } = useParams<{ id: string }>()
  const [article, setArticle] = useState<Article | null>(null)
  const [related, setRelated] = useState<Article[]>([])
  const [categoryMap, setCategoryMap] = useState<Record<string, Category>>({})
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [pinning, setPinning] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setNotFound(false)
    setArticle(null)

    Promise.all([getArticle(id), getCategories(), getArticles()])
      .then(([art, cats, allArticles]) => {
        if (!art) {
          setNotFound(true)
          return
        }
        setArticle(art)
        setCategoryMap(Object.fromEntries(cats.map((c) => [c.id, c])))
        setRelated(
          allArticles
            .filter((a) => a.category === art.category && a.id !== art.id)
            .slice(0, 4)
        )
        incrementViewCount(id).catch(() => {})
      })
      .finally(() => setLoading(false))
  }, [id])

  const tocItems = useMemo(
    () => (article ? extractHeadings(article.content) : []),
    [article]
  )

  async function togglePin() {
    if (!article) return
    setPinning(true)
    try {
      await updateArticle(article.id, { isPinned: !article.isPinned })
      setArticle((a) => (a ? { ...a, isPinned: !a.isPinned } : a))
    } finally {
      setPinning(false)
    }
  }

  return { article, related, categoryMap, loading, notFound, pinning, tocItems, togglePin }
}
