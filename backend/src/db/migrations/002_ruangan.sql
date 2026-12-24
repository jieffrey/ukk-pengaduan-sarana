CREATE TYPE sisi_ruangan AS ENUM ('atas', 'kanan', 'bawah', 'kiri', 'tengah', 'luar');

CREATE TABLE gedung (
  id_gedung  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama       VARCHAR(30) NOT NULL UNIQUE
);

-- nama dan label yang kosong berarti lorong: petaknya ada di denah, tapi tidak bisa dilaporkan.
CREATE TABLE ruangan (
  id_ruangan  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_gedung   INT          NOT NULL REFERENCES gedung (id_gedung),
  lantai      SMALLINT     NOT NULL CHECK (lantai BETWEEN 1 AND 10),
  sisi        sisi_ruangan NOT NULL,
  urutan      SMALLINT     NOT NULL CHECK (urutan > 0),
  nama        VARCHAR(30),
  label       VARCHAR(10),
  datar       BOOLEAN      NOT NULL DEFAULT false,
  CHECK ((nama IS NULL) = (label IS NULL)),
  UNIQUE (id_gedung, nama),
  UNIQUE (id_gedung, lantai, sisi, urutan) DEFERRABLE INITIALLY DEFERRED
);

-- lokasi tetap disimpan sebagai teks, supaya laporan lama tidak berubah kalau nama ruangan diganti.
ALTER TABLE input_aspirasi ALTER COLUMN lokasi TYPE VARCHAR(100);
ALTER TABLE input_aspirasi ADD COLUMN id_ruangan INT REFERENCES ruangan (id_ruangan);
CREATE INDEX idx_input_ruangan ON input_aspirasi (id_ruangan);

-- "Saya juga": satu siswa hanya bisa ikut sekali di satu aspirasi.
CREATE TABLE dukungan (
  id_aspirasi  INT         NOT NULL REFERENCES aspirasi (id_aspirasi) ON DELETE CASCADE,
  nis          VARCHAR(10) NOT NULL REFERENCES siswa (nis) ON DELETE CASCADE,
  dibuat_pada  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (id_aspirasi, nis)
);
CREATE INDEX idx_dukungan_siswa ON dukungan (nis);

-- Diisi saat siswa menekan "Sudah beres". Hanya bisa terisi kalau statusnya Selesai.
ALTER TABLE aspirasi ADD COLUMN dinilai_beres_pada TIMESTAMPTZ;
ALTER TABLE aspirasi ADD CONSTRAINT dinilai_setelah_selesai
  CHECK (dinilai_beres_pada IS NULL OR status = 'Selesai');

-- Batas kabar yang sudah dibaca. Kabarnya sendiri diambil dari histori_aspirasi.
ALTER TABLE siswa ADD COLUMN kabar_dibaca_pada TIMESTAMPTZ NOT NULL DEFAULT now();
