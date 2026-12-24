/** Hayalin ışığı; 3B sahne çalışmadığında onun yerine görünür. */
export default function StarShape({ bright = false }: { bright?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`block rounded-full ${bright ? 'h-14 w-14' : 'h-11 w-11'}`}
      style={{
        background: bright
          ? 'radial-gradient(#fff6dc 6%, #f6b93b 14%, rgb(246 185 59 / .35) 30%, transparent 68%)'
          : 'radial-gradient(#fffaf0 5%, #ffe2a0 11%, rgb(255 226 160 / .3) 26%, transparent 66%)',
      }}
    />
  );
}
