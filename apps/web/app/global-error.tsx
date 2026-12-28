'use client';

/** Kök düzen bile açılamadığında; stil dosyasına güvenmez. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="tr">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          background: '#0D1546',
          color: '#fff',
          font: '20px/1.6 sans-serif',
          padding: '20vh 24px',
        }}
      >
        <h1>Bir şey ters gitti</h1>
        <p>Sayfa açılamadı. Kaydettiklerin yerinde duruyor.</p>
        <button onClick={reset} style={{ font: 'inherit', padding: '12px 24px' }}>
          Tekrar dene
        </button>
      </body>
    </html>
  );
}
