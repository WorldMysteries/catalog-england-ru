interface Window {
  ShakespeareLibrary: {
    init: (element: HTMLElement, options?: { page?: string; id?: number }) => unknown;
    state: Record<string, unknown>;
    toast: (message: string) => void;
  };
  SONNETS: Array<{ id: number; title: string; first: string; lines: string[]; english: string[]; theme: string; label: string; featured: boolean }>;
  icon: (name: string, size?: number, extra?: string) => string;
  roman: (number: number) => string;
  SHAKESPEARE_VIEWS: Record<string, (...args: any[]) => string>;
}
