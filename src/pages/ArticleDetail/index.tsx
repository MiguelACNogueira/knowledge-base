import { useNavigate } from 'react-router-dom'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { useArticleDetail } from './useArticleDetail'
import { ArticleHeader } from './ArticleHeader'
import { ArticleContent } from './ArticleContent'
import { RelatedArticles } from './RelatedArticles'

export function ArticleDetail() {
  const navigate = useNavigate()
  const { article, related, categoryMap, loading, notFound, pinning, tocItems, togglePin } =
    useArticleDetail()

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground text-sm animate-pulse">Loading article…</div>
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

  return (
    <div className="mx-auto max-w-6xl">
      <ArticleHeader
        article={article}
        category={category}
        pinning={pinning}
        onTogglePin={togglePin}
      />

      <Separator className="mt-6" />

      <ArticleContent content={article.content} tocItems={tocItems} />

      <RelatedArticles articles={related} categoryMap={categoryMap} />
    </div>
  )
}
