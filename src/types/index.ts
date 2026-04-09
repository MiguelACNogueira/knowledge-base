import type { Timestamp } from 'firebase/firestore'

export interface Article {
  id: string
  title: string
  content: string
  summary: string
  category: string
  tags: string[]
  author: string
  createdAt: Timestamp
  updatedAt: Timestamp
  isPinned: boolean
  viewCount: number
}

export interface Category {
  id: string
  name: string
  description: string
  icon: string
  sortOrder: number
}
