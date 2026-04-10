import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { getArticle, getCategories, updateArticle, deleteArticle } from '@/lib/firestore'
import type { Article, Category } from '@/types'
import { ArticleForm, type ArticleFormValues } from './ArticleForm'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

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
    try {
      await updateArticle(id, values)
      toast.success('Article updated successfully')
      navigate(`/articles/${id}`)
    } catch {
      toast.error('Failed to update article. Please try again.')
      throw new Error('update failed')
    }
  }

  async function handleDelete() {
    if (!id || !article) return
    try {
      await deleteArticle(id)
      toast.success(`"${article.title}" deleted`)
      navigate('/articles')
    } catch {
      toast.error('Failed to delete article.')
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground text-sm animate-pulse">Loading article…</div>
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
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/articles/${id}`)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <h1 className="text-2xl font-bold">Edit Article</h1>
        </div>

        {/* Delete with confirmation */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <Trash2 className="h-4 w-4 mr-1" /> Delete Article
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete article?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{article.title}"? This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDelete}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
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
