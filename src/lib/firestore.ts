import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  orderBy,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Article, Category } from '@/types'

export async function getArticles(): Promise<Article[]> {
  const q = query(collection(db, 'articles'), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Article))
}

export async function getArticle(id: string): Promise<Article | null> {
  const snap = await getDoc(doc(db, 'articles', id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Article
}

export async function getCategories(): Promise<Category[]> {
  const q = query(collection(db, 'categories'), orderBy('sortOrder'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Category))
}
