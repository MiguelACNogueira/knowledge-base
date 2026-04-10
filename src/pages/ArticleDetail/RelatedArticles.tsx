import { useNavigate } from 'react-router-dom'
import { Separator } from '@/components/ui/separator'
import type { Article, Category } from '@/types'

interface RelatedArticlesProps {
  articles: Article[]
  categoryMap: Record<string, Category>
}

export function RelatedArticles({ articles, categoryMap }: RelatedArticlesProps) {
  const navigate = useNavigate()

  if (articles.length === 0) return null

  return (
    <section className="mt-12 space-y-4">
      <Separator />
      <h2 className="text-lg font-semibold mt-6">Related Articles</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {articles.map((article) => {
          const cat = categoryMap[article.category]
          return (
            <button
              key={article.id}
              onClick={() => navigate(`/articles/${article.id}`)}
              className="text-left rounded-lg border border-border p-4 hover:bg-muted/40 transition-colors space-y-1"
            >
              <p className="font-medium text-sm leading-snug">{article.title}</p>
              {article.summary && (
                <p className="text-xs text-muted-foreground line-clamp-2">{article.summary}</p>
              )}
              {cat && (
                <p className="text-xs text-muted-foreground">
                  {cat.icon} {cat.name}
                </p>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
