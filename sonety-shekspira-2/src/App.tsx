import { useLayoutEffect, useRef } from 'react';
import './data/sonnets.js';
import './icons.js';
import './views.js';
import './library.js';

export default function App() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (root.current) {
      window.ShakespeareLibrary.init(root.current, { page: 'home' });
    }
  }, []);

  return <div ref={root} className="site-shell" />;
}
