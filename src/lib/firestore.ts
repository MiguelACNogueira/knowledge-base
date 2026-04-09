import {
  collection,
  getDocs,
  getDoc,
  addDoc,
  doc,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  increment,
  setDoc,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Article, Category } from '@/types'

// ─── Articles ────────────────────────────────────────────────────────────────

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

export async function createArticle(
  data: Omit<Article, 'id' | 'createdAt' | 'updatedAt' | 'viewCount'>
): Promise<string> {
  const now = Timestamp.now()
  const ref = await addDoc(collection(db, 'articles'), {
    ...data,
    createdAt: now,
    updatedAt: now,
    viewCount: 0,
  })
  return ref.id
}

export async function updateArticle(
  id: string,
  data: Partial<Omit<Article, 'id' | 'createdAt' | 'viewCount'>>
): Promise<void> {
  await updateDoc(doc(db, 'articles', id), {
    ...data,
    updatedAt: Timestamp.now(),
  })
}

export async function deleteArticle(id: string): Promise<void> {
  await deleteDoc(doc(db, 'articles', id))
}

export async function incrementViewCount(id: string): Promise<void> {
  await updateDoc(doc(db, 'articles', id), { viewCount: increment(1) })
}

// ─── Categories ──────────────────────────────────────────────────────────────

export async function getCategories(): Promise<Category[]> {
  const q = query(collection(db, 'categories'), orderBy('sortOrder'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Category))
}

export async function createCategory(
  data: Omit<Category, 'id'>
): Promise<string> {
  const ref = await addDoc(collection(db, 'categories'), data)
  return ref.id
}

export async function updateCategory(
  id: string,
  data: Partial<Omit<Category, 'id'>>
): Promise<void> {
  await updateDoc(doc(db, 'categories', id), data)
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, 'categories', id))
}

export async function upsertCategory(id: string, data: Omit<Category, 'id'>): Promise<void> {
  await setDoc(doc(db, 'categories', id), data)
}
