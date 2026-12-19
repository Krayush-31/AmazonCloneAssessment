export interface Review {
  rating: number;
  comment: string;
  date?: string;
  reviewerName: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  rating: number;
  category: string;
  brand?: string;
  thumbnail: string;
  images: string[];
  reviews?: Review[];
}

export interface ProductResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface Category {
  slug: string;
  name: string;
  url?: string;
}

export interface Filters {
  category: string;
  brands: string[];
  min: string;
  max: string;
  query: string;
  page: number;
  minRating: number;
}
