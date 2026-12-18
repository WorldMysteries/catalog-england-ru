export interface Book {
  pages: Record<string, string>;
  css: string;
}

export function buildBook(): Book;
