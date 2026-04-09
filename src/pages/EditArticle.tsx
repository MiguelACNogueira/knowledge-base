import { useParams } from 'react-router-dom'

export function EditArticle() {
  const { id } = useParams()
  return (
    <div>
      <h1 className="text-2xl font-bold">Edit Article #{id}</h1>
      <p className="mt-2 text-muted-foreground">Edit article details.</p>
    </div>
  )
}
