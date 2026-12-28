'use client';

import { useState, type ComponentProps } from 'react';
import Input from './Input';

/** Yazılanı görmeyi sağlayan şifre alanı; tekrar yazdırmaya gerek kalmaz. */
export default function PasswordInput(props: Omit<ComponentProps<typeof Input>, 'type'>) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <Input {...props} type={shown ? 'text' : 'password'} />
      <label className="mt-2 inline-flex cursor-pointer items-center gap-2.5 py-1">
        <input
          type="checkbox"
          className="h-5 w-5 shrink-0 accent-[#C21F3A]"
          checked={shown}
          onChange={(e) => setShown(e.target.checked)}
        />
        Şifreyi göster
      </label>
    </div>
  );
}
