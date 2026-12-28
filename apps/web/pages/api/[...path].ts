import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * API'yi (apps/api) sitenin kendi adresinde, /api altında çalıştırır; ayrı sunucu gerekmez.
 * Ayarlar eksikken derleme düşmesin diye uygulama ilk istekte yüklenir.
 */
export const config = {
  api: { bodyParser: false, externalResolver: true },
  maxDuration: 60,
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let app: (req: NextApiRequest, res: NextApiResponse) => void;
  try {
    app = (await import('../../../api/src/app')).default as unknown as typeof app;
  } catch (err) {
    console.error(err);
    res
      .status(503)
      .json({ success: false, error: 'Sunucu ayarları eksik. npm run kontrol ile bak.' });
    return;
  }
  app(req, res);
}
