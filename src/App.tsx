import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { Home } from '@/pages/Home'
import { Articles } from '@/pages/Articles'
import { ArticleDetail } from '@/pages/ArticleDetail'
import { NewArticle } from '@/pages/NewArticle'
import { EditArticle } from '@/pages/EditArticle'
import { Categories } from '@/pages/Categories'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/new" element={<NewArticle />} />
          <Route path="/articles/:id" element={<ArticleDetail />} />
          <Route path="/articles/:id/edit" element={<EditArticle />} />
          <Route path="/categories" element={<Categories />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
