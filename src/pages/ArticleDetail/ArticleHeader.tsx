import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { Pencil, Trash2, Eye, CalendarDays, User, Pin, PinOff } from 'lucide-react'
import { deleteArticle } from '@/lib/firestore'
import type { Article, Category } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb } from '@/components/Breadcrumb'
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

interface ArticleHeaderProps {
  article: Article
  category: Category | undefined
  pinning: boolean
  onTogglePin: () => Promise<void>
}

export function ArticleHeader({ article, category, pinning, onTogglePin }: ArticleHeaderProps) {
  const navigate = useNavigate()

  const createdDate = article.createdAt
    ? format(article.createdAt.toDate(), 'MMM d, yyyy')
    : '—'
  const updatedDate = article.updatedAt
    ? format(article.updatedAt.toDate(), 'MMM d, yyyy')
    : '—'

  return (
    <header className="space-y-4">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Home', to: '/' },
          {
            label: category?.name ?? 'Articles',
            to: category ? `/articles?category=${category.id}` : '/articles',
          },
          { label: article.title },
        ]}
      />

      {/* Category badge + pin indicator + actions */}
      <div className="flex items-center justify-between gap-2 flex-wrap mt-4">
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

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onTogglePin}
            disabled={pinning}
            className="gap-1.5"
          >
            {article.isPinned ? (
              <>
                <PinOff className="h-3.5 w-3.5" /> Unpin
              </>
            ) : (
              <>
                <Pin className="h-3.5 w-3.5" /> Pin
              </>
            )}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/articles/${article.id}/edit`)}
          >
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

      {/* Title & summary */}
      <h1 className="text-3xl font-bold leading-tight">{article.title}</h1>
      {article.summary && (
        <p className="text-muted-foreground text-base leading-relaxed">{article.summary}</p>
      )}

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

      {/* Clickable tags */}
      {article.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {article.tags.map((tag) => (
            <button
              key={tag}
              onClick={() => navigate(`/articles?tag=${tag}`)}
              className="focus:outline-none"
            >
              <Badge variant="outline" className="cursor-pointer hover:bg-accent transition-colors">
                {tag}
              </Badge>
            </button>
          ))}
        </div>
      )}
    </header>
  )
}
