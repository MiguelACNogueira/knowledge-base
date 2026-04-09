import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getArticle, getCategories, updateArticle } from '@/lib/firestore'
import type { Article, Category } from '@/types'
import { ArticleForm, type ArticleFormValues } from '@/components/ArticleForm'
import { Button } from '@/components/ui/button'

export function EditArticle() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [article, setArticle] = useState<Article | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    Promise.all([getArticle(id), getCategories()])
      .then(([art, cats]) => {
        setArticle(art)
        setCategories(cats)
      })
      .finally(() => setLoading(false))
  }, [id])

  async function handleSubmit(values: ArticleFormValues) {
    if (!id) return
    await updateArticle(id, values)
    navigate(`/articles/${id}`)
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading article…</div>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-muted-foreground">Article not found.</p>
        <Button variant="outline" size="sm" onClick={() => navigate('/articles')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Articles
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/articles/${id}`)}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <h1 className="text-2xl font-bold">Edit Article</h1>
      </div>

      <ArticleForm
        initial={{
          title: article.title,
          summary: article.summary,
          content: article.content,
          category: article.category,
          tags: article.tags,
          author: article.author,
          isPinned: article.isPinned,
        }}
        categories={categories}
        onSubmit={handleSubmit}
        submitLabel="Save Changes"
        onCancel={() => navigate(`/articles/${id}`)}
      />
    </div>
  )
}
