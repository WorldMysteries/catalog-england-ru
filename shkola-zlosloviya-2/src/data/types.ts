export interface TocGroup {
  id: string;
  title: string;
  subtitle: string;
  slugs: string[];
}

export interface BookPageMeta {
  slug: string;
  file: string;
  order?: number;
  totalChapters?: number;
  tag: string;
  eyebrow: string;
  title: string;
  shortTitle: string;
  summary: string;
  setting?: string;
  characters?: { id: string; name: string }[];
  readingTime: string;
  isReadingPage: boolean;
}

export interface BookPageFull extends BookPageMeta {
  bodyHtml: string;
  footnotes?: string[];
}
