import { slugify } from '@utils/slugify'

export const postUrl = (id: string): string => `/posts/${id}/`

export const tagUrl = (tag: string): string => `/tags/${slugify(tag)}/`

export const categoryUrl = (category: string, page = 1): string => `/categories/${slugify(category)}/${page}/`
