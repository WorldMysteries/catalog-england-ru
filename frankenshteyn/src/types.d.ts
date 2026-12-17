declare module './book-runtime.js';
declare module '*.css';
declare module '*.jpg' {
  const src: string;
  export default src;
}

interface BookRuntime {
  init: () => void;
  closeOverlays?: () => void;
}

interface Window {
  FrankensteinBook?: BookRuntime;
}
