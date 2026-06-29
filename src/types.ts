export interface PDFTool {
  id: string;
  name: string;
  description: string;
  category: 'convert' | 'organize' | 'security' | 'edit';
  icon: string;
  seoTitle: string;
  seoDescription: string;
  features: string[];
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  readTime: string;
  date: string;
  author: string;
  tags: string[];
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  toolUsed?: string;
}

export type ActiveTab = 'all' | 'convert' | 'organize' | 'security' | 'edit';
export type PageView = 'home' | 'tool' | 'blog' | 'reviews' | 'blog-post';
