CREATE TYPE status_aspirasi AS ENUM ('Menunggu', 'Proses', 'Selesai');

CREATE TABLE admin (
  id_admin   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username   VARCHAR(50)  NOT NULL UNIQUE,
  nama       VARCHAR(100) NOT NULL,
  password   VARCHAR(255) NOT NULL
);

CREATE TABLE siswa (
  nis        VARCHAR(10)  PRIMARY KEY CHECK (nis ~ '^[0-9]+$'),
  nama       VARCHAR(100) NOT NULL,
  kelas      VARCHAR(10)  NOT NULL,
  password   VARCHAR(255) NOT NULL
);

CREATE TABLE kategori (
  id_kategori   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ket_kategori  VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE input_aspirasi (
  id_pelaporan  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nis           VARCHAR(10)  NOT NULL REFERENCES siswa (nis),
  id_kategori   INT          NOT NULL REFERENCES kategori (id_kategori),
  lokasi        VARCHAR(50)  NOT NULL,
  ket           VARCHAR(500) NOT NULL,
  foto          VARCHAR(255),
  dibuat_pada   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE aspirasi (
  id_aspirasi     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_pelaporan    INT NOT NULL UNIQUE REFERENCES input_aspirasi (id_pelaporan) ON DELETE CASCADE,
  id_admin        INT REFERENCES admin (id_admin),
  status          status_aspirasi NOT NULL DEFAULT 'Menunggu',
  feedback        TEXT,
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE histori_aspirasi (
  id_histori   INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_aspirasi  INT NOT NULL REFERENCES aspirasi (id_aspirasi) ON DELETE CASCADE,
  id_admin     INT REFERENCES admin (id_admin),
  status       status_aspirasi NOT NULL,
  catatan      TEXT,
  dibuat_pada  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_input_tanggal  ON input_aspirasi (dibuat_pada DESC);
CREATE INDEX idx_input_siswa    ON input_aspirasi (nis, dibuat_pada DESC);
CREATE INDEX idx_input_kategori ON input_aspirasi (id_kategori, dibuat_pada DESC);
CREATE INDEX idx_aspirasi_status ON aspirasi (status);
CREATE INDEX idx_histori_aspirasi ON histori_aspirasi (id_aspirasi, dibuat_pada);
