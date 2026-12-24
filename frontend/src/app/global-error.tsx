'use client';

import ErrorPage from './error';
import './style.css';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="es"><body><ErrorPage error={error} reset={reset} /></body></html>;
}
