-- Ramazan akşamı hatırlatması. YALNIZCA schema.sql bu dosyadan önceki hâliyle kurulmuş
-- projede, 001'den sonra bir kez çalıştırılır; güncel schema.sql bunu zaten içerir.
ALTER TABLE users ADD COLUMN ramadan_reminder boolean NOT NULL DEFAULT false;
