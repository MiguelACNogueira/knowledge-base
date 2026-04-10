import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { getCategories, createArticle } from '@/lib/firestore'
import type { Category } from '@/types'
import { ArticleForm, type ArticleFormValues } from './ArticleForm'
import { Button } from '@/components/ui/button'

export function NewArticle() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    getCategories().then(setCategories)
  }, [])

  async function handleSubmit(values: ArticleFormValues) {
    try {
      const id = await createArticle(values)
      toast.success('Article created successfully')
      navigate(`/articles/${id}`)
    } catch {
      toast.error('Failed to create article. Please try again.')
      throw new Error('create failed')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/articles')}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Articles
        </Button>
        <h1 className="text-2xl font-bold">New Article</h1>
      </div>

      <ArticleForm
        categories={categories}
        onSubmit={handleSubmit}
        submitLabel="Create Article"
        onCancel={() => navigate('/articles')}
      />
    </div>
  )
}
