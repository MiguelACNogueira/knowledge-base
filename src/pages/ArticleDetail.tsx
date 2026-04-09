import { useParams } from 'react-router-dom'

export function ArticleDetail() {
  const { id } = useParams()
  return (
    <div>
      <h1 className="text-2xl font-bold">Article #{id}</h1>
      <p className="mt-2 text-muted-foreground">Viewing article details.</p>
    </div>
  )
}
