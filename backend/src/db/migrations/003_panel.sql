-- Nomor kartu (UID) untuk melapor dari panel. Boleh kosong, karena lewat aplikasi tidak butuh kartu.
ALTER TABLE siswa ADD COLUMN uid_kartu VARCHAR(29) UNIQUE
  CHECK (uid_kartu ~ '^[0-9A-F]{2}(:[0-9A-F]{2}){3,9}$');

-- Panel lapor di ruangan. Satu ruangan paling banyak satu panel.
CREATE TABLE perangkat (
  id_perangkat      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_ruangan        INT         NOT NULL UNIQUE REFERENCES ruangan (id_ruangan) ON DELETE CASCADE,
  -- Kuncinya sendiri tidak disimpan. Alasannya ada di src/lib/kunci-alat.ts.
  kunci_hash        CHAR(64)    NOT NULL UNIQUE,
  terakhir_aktif    TIMESTAMPTZ,
  -- Kartu terakhir yang ditempelkan tapi belum terdaftar, supaya bisa disalin admin.
  kartu_asing       VARCHAR(29),
  kartu_asing_pada  TIMESTAMPTZ,
  dibuat_pada       TIMESTAMPTZ NOT NULL DEFAULT now()
);
