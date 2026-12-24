-- Skema dan data demo Aplikasi Pengaduan Sarana Sekolah, hasil pg_dump dari PostgreSQL 18.4.
-- Cara memulihkan ada di docs/README.md. Pulihkan ke database yang masih kosong.

--
-- PostgreSQL database dump
--


-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: sisi_ruangan; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.sisi_ruangan AS ENUM (
    'atas',
    'kanan',
    'bawah',
    'kiri',
    'tengah',
    'luar'
);


--
-- Name: status_aspirasi; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.status_aspirasi AS ENUM (
    'Menunggu',
    'Proses',
    'Selesai'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin (
    id_admin integer NOT NULL,
    username character varying(50) NOT NULL,
    nama character varying(100) NOT NULL,
    password character varying(255) NOT NULL
);


--
-- Name: admin_id_admin_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.admin ALTER COLUMN id_admin ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.admin_id_admin_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: aspirasi; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.aspirasi (
    id_aspirasi integer NOT NULL,
    id_pelaporan integer NOT NULL,
    id_admin integer,
    status public.status_aspirasi DEFAULT 'Menunggu'::public.status_aspirasi NOT NULL,
    feedback text,
    diperbarui_pada timestamp with time zone DEFAULT now() NOT NULL,
    dinilai_beres_pada timestamp with time zone,
    CONSTRAINT dinilai_setelah_selesai CHECK (((dinilai_beres_pada IS NULL) OR (status = 'Selesai'::public.status_aspirasi)))
);


--
-- Name: aspirasi_id_aspirasi_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.aspirasi ALTER COLUMN id_aspirasi ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.aspirasi_id_aspirasi_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: dukungan; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.dukungan (
    id_aspirasi integer NOT NULL,
    nis character varying(10) NOT NULL,
    dibuat_pada timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: gedung; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gedung (
    id_gedung integer NOT NULL,
    nama character varying(30) NOT NULL
);


--
-- Name: gedung_id_gedung_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.gedung ALTER COLUMN id_gedung ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.gedung_id_gedung_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: histori_aspirasi; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.histori_aspirasi (
    id_histori integer NOT NULL,
    id_aspirasi integer NOT NULL,
    id_admin integer,
    status public.status_aspirasi NOT NULL,
    catatan text,
    dibuat_pada timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: histori_aspirasi_id_histori_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.histori_aspirasi ALTER COLUMN id_histori ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.histori_aspirasi_id_histori_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: input_aspirasi; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.input_aspirasi (
    id_pelaporan integer NOT NULL,
    nis character varying(10) NOT NULL,
    id_kategori integer NOT NULL,
    lokasi character varying(100) NOT NULL,
    ket character varying(500) NOT NULL,
    foto character varying(255),
    dibuat_pada timestamp with time zone DEFAULT now() NOT NULL,
    id_ruangan integer
);


--
-- Name: input_aspirasi_id_pelaporan_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.input_aspirasi ALTER COLUMN id_pelaporan ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.input_aspirasi_id_pelaporan_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: kategori; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.kategori (
    id_kategori integer NOT NULL,
    ket_kategori character varying(30) NOT NULL
);


--
-- Name: kategori_id_kategori_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.kategori ALTER COLUMN id_kategori ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.kategori_id_kategori_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: migrasi; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.migrasi (
    nama_file character varying(255) NOT NULL,
    dijalankan_pada timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: perangkat; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.perangkat (
    id_perangkat integer NOT NULL,
    id_ruangan integer NOT NULL,
    kunci_hash character(64) NOT NULL,
    terakhir_aktif timestamp with time zone,
    kartu_asing character varying(29),
    kartu_asing_pada timestamp with time zone,
    dibuat_pada timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: perangkat_id_perangkat_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.perangkat ALTER COLUMN id_perangkat ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.perangkat_id_perangkat_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: ruangan; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ruangan (
    id_ruangan integer NOT NULL,
    id_gedung integer NOT NULL,
    lantai smallint NOT NULL,
    sisi public.sisi_ruangan NOT NULL,
    urutan smallint NOT NULL,
    nama character varying(30),
    label character varying(10),
    datar boolean DEFAULT false NOT NULL,
    CONSTRAINT ruangan_check CHECK (((nama IS NULL) = (label IS NULL))),
    CONSTRAINT ruangan_lantai_check CHECK (((lantai >= 1) AND (lantai <= 10))),
    CONSTRAINT ruangan_urutan_check CHECK ((urutan > 0))
);


--
-- Name: ruangan_id_ruangan_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.ruangan ALTER COLUMN id_ruangan ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.ruangan_id_ruangan_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: siswa; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.siswa (
    nis character varying(10) NOT NULL,
    nama character varying(100) NOT NULL,
    kelas character varying(10) NOT NULL,
    password character varying(255) NOT NULL,
    kabar_dibaca_pada timestamp with time zone DEFAULT now() NOT NULL,
    uid_kartu character varying(29),
    CONSTRAINT siswa_nis_check CHECK (((nis)::text ~ '^[0-9]+$'::text)),
    CONSTRAINT siswa_uid_kartu_check CHECK (((uid_kartu)::text ~ '^[0-9A-F]{2}(:[0-9A-F]{2}){3,9}$'::text))
);


--
-- Data for Name: admin; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.admin (id_admin, username, nama, password) OVERRIDING SYSTEM VALUE VALUES (1, 'admin', 'Petugas Sarana', '$argon2id$v=19$m=65536,t=2,p=1$P7r0s4LbzabHdTBxuUe4WnJO9T2p5hf8hV54bYLTC8Y$UqF5T6oTmLHum8O43oipQdsKXNKpYt5hp3tVKcWzk/k');


--
-- Data for Name: aspirasi; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (3, 3, 1, 'Proses', 'Proyektor dibawa ke tempat servis.', '2026-11-21 10:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (4, 4, NULL, 'Menunggu', NULL, '2026-11-14 09:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (6, 6, 1, 'Selesai', 'Keran sudah diganti.', '2026-11-24 10:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (7, 7, NULL, 'Menunggu', NULL, '2026-11-27 13:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (10, 10, 1, 'Proses', 'Meja akan dilas hari Jumat.', '2026-12-10 11:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (11, 11, 1, 'Proses', 'Remote pengganti sudah dipesan.', '2026-12-17 09:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (12, 12, NULL, 'Menunggu', NULL, '2026-12-15 10:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (14, 14, NULL, 'Menunggu', NULL, '2026-12-20 09:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (15, 15, NULL, 'Menunggu', NULL, '2026-12-22 08:00:00+07', NULL);
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (1, 1, 1, 'Selesai', 'AC sudah tidak menetes.', '2026-11-08 14:00:00+07', '2026-11-08 17:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (2, 2, 1, 'Selesai', 'Dua lampu sudah diganti.', '2026-11-08 11:00:00+07', '2026-11-08 14:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (5, 5, 1, 'Selesai', 'Tiga kursi sudah diganti.', '2026-11-19 09:00:00+07', '2026-11-19 12:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (8, 8, 1, 'Selesai', 'Fitting lampu sudah diganti.', '2026-12-05 14:00:00+07', '2026-12-05 17:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (9, 9, 1, 'Selesai', 'Kabel HDMI sudah diganti.', '2026-12-07 10:00:00+07', '2026-12-07 13:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada, dinilai_beres_pada) OVERRIDING SYSTEM VALUE VALUES (13, 13, 1, 'Selesai', 'Gagang pintu sudah dipasang lagi.', '2026-12-17 13:00:00+07', '2026-12-17 16:00:00+07');


--
-- Data for Name: dukungan; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (1, '0051234502', '2026-11-03 10:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (2, '0051234501', '2026-11-06 11:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (2, '0051234505', '2026-11-06 11:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (3, '0051234504', '2026-11-11 09:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (4, '0051234502', '2026-11-14 11:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (4, '0051234503', '2026-11-14 11:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (4, '0051234505', '2026-11-14 11:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (6, '0051234503', '2026-11-22 14:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (7, '0051234504', '2026-11-27 15:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (8, '0051234505', '2026-12-02 09:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (10, '0051234502', '2026-12-08 11:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (11, '0051234502', '2026-12-11 10:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (11, '0051234505', '2026-12-11 10:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (12, '0051234501', '2026-12-15 12:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (13, '0051234501', '2026-12-16 09:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (14, '0051234503', '2026-12-20 11:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (14, '0051234505', '2026-12-20 11:00:00+07');
INSERT INTO public.dukungan (id_aspirasi, nis, dibuat_pada) VALUES (15, '0051234504', '2026-12-22 10:00:00+07');


--
-- Data for Name: gedung; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.gedung (id_gedung, nama) OVERRIDING SYSTEM VALUE VALUES (1, 'Gedung 1');
INSERT INTO public.gedung (id_gedung, nama) OVERRIDING SYSTEM VALUE VALUES (2, 'Gedung 2');


--
-- Data for Name: histori_aspirasi; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (1, 1, NULL, 'Menunggu', NULL, '2026-11-03 08:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (2, 1, 1, 'Proses', 'Teknisi AC dijadwalkan besok.', '2026-11-05 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (3, 1, 1, 'Proses', 'Saluran pembuangan sudah dibersihkan.', '2026-11-06 13:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (4, 1, 1, 'Selesai', 'AC sudah tidak menetes.', '2026-11-08 14:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (5, 2, NULL, 'Menunggu', NULL, '2026-11-06 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (6, 2, 1, 'Selesai', 'Dua lampu sudah diganti.', '2026-11-08 11:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (7, 3, NULL, 'Menunggu', NULL, '2026-11-11 07:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (8, 3, 1, 'Proses', 'Proyektor dibawa ke tempat servis.', '2026-11-12 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (9, 3, 1, 'Proses', 'Menunggu suku cadang lensa.', '2026-11-21 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (10, 4, NULL, 'Menunggu', NULL, '2026-11-14 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (11, 5, NULL, 'Menunggu', NULL, '2026-11-16 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (12, 5, 1, 'Proses', 'Kursi pengganti diambil dari gudang.', '2026-11-18 08:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (13, 5, 1, 'Selesai', 'Tiga kursi sudah diganti.', '2026-11-19 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (14, 6, NULL, 'Menunggu', NULL, '2026-11-22 12:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (15, 6, 1, 'Selesai', 'Keran sudah diganti.', '2026-11-24 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (16, 7, NULL, 'Menunggu', NULL, '2026-11-27 13:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (17, 8, NULL, 'Menunggu', NULL, '2026-12-02 07:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (18, 8, 1, 'Proses', 'Teknisi memeriksa jalur kabel.', '2026-12-03 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (19, 8, 1, 'Selesai', 'Fitting lampu sudah diganti.', '2026-12-05 14:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (20, 9, NULL, 'Menunggu', NULL, '2026-12-04 08:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (21, 9, 1, 'Selesai', 'Kabel HDMI sudah diganti.', '2026-12-07 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (22, 10, NULL, 'Menunggu', NULL, '2026-12-08 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (23, 10, 1, 'Proses', 'Meja akan dilas hari Jumat.', '2026-12-10 11:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (24, 11, NULL, 'Menunggu', NULL, '2026-12-11 08:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (25, 11, 1, 'Proses', 'Remote pengganti sudah dipesan.', '2026-12-13 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (26, 11, 1, 'Proses', 'Remote dikirim dari toko.', '2026-12-17 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (27, 12, NULL, 'Menunggu', NULL, '2026-12-15 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (28, 13, NULL, 'Menunggu', NULL, '2026-12-16 07:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (29, 13, 1, 'Selesai', 'Gagang pintu sudah dipasang lagi.', '2026-12-17 13:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (30, 14, NULL, 'Menunggu', NULL, '2026-12-20 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (31, 15, NULL, 'Menunggu', NULL, '2026-12-22 08:00:00+07');


--
-- Data for Name: input_aspirasi; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (1, '0051234501', 1, 'Ruang 18, Gedung 1 lantai 4', 'AC meneteskan air ke meja baris depan.', NULL, '2026-11-03 08:00:00+07', 39);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (2, '0051234502', 2, 'Lab RPL, Gedung 1 lantai 3', 'Dua lampu di baris belakang mati.', NULL, '2026-11-06 09:00:00+07', 28);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (3, '0051234503', 3, 'Ruang 8, Gedung 1 lantai 2', 'Gambar proyektor berbayang dan warnanya kuning.', NULL, '2026-11-11 07:00:00+07', 23);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (4, '0051234504', 1, 'Ruang 4, Gedung 1 lantai 1', 'AC menyala tapi tidak dingin.', NULL, '2026-11-14 09:00:00+07', 11);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (5, '0051234505', 4, 'Ruang 7, Gedung 1 lantai 2', 'Tiga kursi patah di bagian sandaran.', NULL, '2026-11-16 10:00:00+07', 22);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (6, '0051234501', 5, 'Toilet, Gedung 1 lantai 1', 'Keran wastafel tidak bisa ditutup rapat.', NULL, '2026-11-22 12:00:00+07', 6);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (7, '0051234502', 5, 'Perpustakaan, Gedung 1 lantai 1', 'Stopkontak dekat meja baca tidak ada listriknya.', NULL, '2026-11-27 13:00:00+07', 4);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (8, '0051234503', 2, 'Ruang 16, Gedung 1 lantai 4', 'Lampu berkedip terus.', NULL, '2026-12-02 07:00:00+07', 38);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (9, '0051234504', 3, 'Lab Network, Gedung 1 lantai 2', 'Proyektor tidak terdeteksi lewat kabel HDMI.', NULL, '2026-12-04 08:00:00+07', 16);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (10, '0051234505', 4, 'Ruang 7, Gedung 1 lantai 2', 'Kaki meja guru goyang.', NULL, '2026-12-08 09:00:00+07', 22);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (11, '0051234501', 1, 'Lab RPL, Gedung 1 lantai 3', 'Remote AC hilang, suhu tidak bisa diatur.', NULL, '2026-12-11 08:00:00+07', 28);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (12, '0051234502', 2, 'Ruang 13, Gedung 1 lantai 3', 'Lampu dekat papan tulis redup.', NULL, '2026-12-15 10:00:00+07', 31);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (13, '0051234503', 5, 'Ruang 8, Gedung 1 lantai 2', 'Gagang pintu kelas lepas.', NULL, '2026-12-16 07:00:00+07', 23);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (14, '0051234504', 4, 'Ruang 9, Gedung 1 lantai 2', 'Beberapa kursi lipat macet dan sulit dibuka.', NULL, '2026-12-20 09:00:00+07', 14);
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada, id_ruangan) OVERRIDING SYSTEM VALUE VALUES (15, '0051234505', 1, 'Lab Network, Gedung 1 lantai 2', 'AC berbunyi keras saat dinyalakan.', NULL, '2026-12-22 08:00:00+07', 16);


--
-- Data for Name: kategori; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.kategori (id_kategori, ket_kategori) OVERRIDING SYSTEM VALUE VALUES (1, 'AC');
INSERT INTO public.kategori (id_kategori, ket_kategori) OVERRIDING SYSTEM VALUE VALUES (2, 'Lampu');
INSERT INTO public.kategori (id_kategori, ket_kategori) OVERRIDING SYSTEM VALUE VALUES (3, 'Proyektor');
INSERT INTO public.kategori (id_kategori, ket_kategori) OVERRIDING SYSTEM VALUE VALUES (4, 'Meja/Kursi');
INSERT INTO public.kategori (id_kategori, ket_kategori) OVERRIDING SYSTEM VALUE VALUES (5, 'Lainnya');


--
-- Data for Name: migrasi; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.migrasi (nama_file, dijalankan_pada) VALUES ('001_init.sql', '2026-12-25 01:12:44.297791+07');
INSERT INTO public.migrasi (nama_file, dijalankan_pada) VALUES ('002_ruangan.sql', '2026-12-25 01:12:44.352864+07');
INSERT INTO public.migrasi (nama_file, dijalankan_pada) VALUES ('003_panel.sql', '2026-12-25 01:12:44.38101+07');


--
-- Data for Name: perangkat; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: ruangan; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (1, 1, 1, 'atas', 1, 'Ruang TU', 'TU', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (2, 1, 1, 'atas', 2, NULL, NULL, false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (3, 1, 1, 'atas', 3, 'Ruang Guru', 'Guru', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (4, 1, 1, 'atas', 4, 'Perpustakaan', 'Perpus', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (5, 1, 1, 'kiri', 1, 'Kantin', 'Kantin', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (6, 1, 1, 'kanan', 1, 'Toilet', 'Toilet', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (7, 1, 1, 'kanan', 2, NULL, NULL, false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (8, 1, 1, 'bawah', 1, 'Ruang 1', '1', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (9, 1, 1, 'bawah', 2, 'Ruang 2', '2', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (10, 1, 1, 'bawah', 3, 'Ruang 3', '3', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (11, 1, 1, 'bawah', 4, 'Ruang 4', '4', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (12, 1, 1, 'tengah', 1, 'Lapangan', 'Lapangan', true);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (13, 1, 1, 'luar', 1, 'Musholla', 'Musholla', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (14, 1, 2, 'atas', 1, 'Ruang 9', '9', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (15, 1, 2, 'atas', 2, 'Ruang 10', '10', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (16, 1, 2, 'atas', 3, 'Lab Network', 'Network', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (17, 1, 2, 'atas', 4, 'Ruang Server', 'Server', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (18, 1, 2, 'atas', 5, 'Ruang Guru 2', 'Guru 2', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (19, 1, 2, 'kiri', 1, 'Gudang', 'Gudang', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (20, 1, 2, 'bawah', 1, 'Ruang 5', '5', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (21, 1, 2, 'bawah', 2, 'Ruang 6', '6', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (22, 1, 2, 'bawah', 3, 'Ruang 7', '7', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (23, 1, 2, 'bawah', 4, 'Ruang 8', '8', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (24, 1, 3, 'atas', 1, 'Ruang 20', '20', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (25, 1, 3, 'atas', 2, 'Ruang 21', '21', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (26, 1, 3, 'atas', 3, 'Ruang 22', '22', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (27, 1, 3, 'atas', 4, 'Ruang 23', '23', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (28, 1, 3, 'atas', 5, 'Lab RPL', 'Lab RPL', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (29, 1, 3, 'bawah', 1, 'Ruang 11', '11', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (30, 1, 3, 'bawah', 2, 'Ruang 12', '12', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (31, 1, 3, 'bawah', 3, 'Ruang 13', '13', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (32, 1, 3, 'bawah', 4, 'Ruang 14', '14', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (33, 1, 4, 'kanan', 1, 'Ruang 24', '24', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (34, 1, 4, 'kanan', 2, 'Ruang 25', '25', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (35, 1, 4, 'kanan', 3, 'Ruang 26', '26', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (36, 1, 4, 'kanan', 4, 'Ruang 27', '27', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (37, 1, 4, 'bawah', 1, 'Ruang 15', '15', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (38, 1, 4, 'bawah', 2, 'Ruang 16', '16', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (39, 1, 4, 'bawah', 3, 'Ruang 18', '18', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (40, 1, 4, 'bawah', 4, 'Lab TEI', 'TEI', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (41, 2, 1, 'atas', 1, 'Studio', 'Studio', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (42, 2, 1, 'atas', 2, 'Ruang Kesiswaan', 'Kesiswaan', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (43, 2, 1, 'atas', 3, NULL, NULL, false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (44, 2, 1, 'atas', 4, 'Ruang Guru Gedung 2', 'Guru', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (45, 2, 1, 'kiri', 1, 'RPS', 'RPS', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (46, 2, 1, 'kanan', 1, 'Ruang belum bernama', 'Ruang ?', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (47, 2, 1, 'bawah', 1, NULL, NULL, false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (48, 2, 1, 'bawah', 2, 'Pos Satpam', 'Satpam', false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (49, 2, 1, 'bawah', 3, NULL, NULL, false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (50, 2, 1, 'bawah', 4, NULL, NULL, false);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (51, 2, 1, 'tengah', 1, 'Halaman', 'Halaman', true);
INSERT INTO public.ruangan (id_ruangan, id_gedung, lantai, sisi, urutan, nama, label, datar) OVERRIDING SYSTEM VALUE VALUES (52, 2, 1, 'luar', 1, 'Parkir', 'Parkir', true);


--
-- Data for Name: siswa; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.siswa (nis, nama, kelas, password, kabar_dibaca_pada, uid_kartu) VALUES ('0051234503', 'Cahyo Nugroho', 'XI TKJ 1', '$argon2id$v=19$m=65536,t=2,p=1$s1tZcM/AAGwpuKGB8Khjpgbr/78mlIgsNBBUOpbSsJ0$CXhtiHwXk5z59q0WKWsj42YoKp0tKpKK+0fvsXETs5U', '2026-12-15 12:00:00+07', NULL);
INSERT INTO public.siswa (nis, nama, kelas, password, kabar_dibaca_pada, uid_kartu) VALUES ('0051234504', 'Dewi Anggraini', 'XI TKJ 2', '$argon2id$v=19$m=65536,t=2,p=1$Qf170vifrUk2NCb51FM532sWK+xHS/J2oyZqnBOiymw$FuInW5oCbgzAMQobw319S0cqTOQtLrC91Bh9h604c3E', '2026-12-15 12:00:00+07', NULL);
INSERT INTO public.siswa (nis, nama, kelas, password, kabar_dibaca_pada, uid_kartu) VALUES ('0051234505', 'Eka Saputra', 'X RPL 1', '$argon2id$v=19$m=65536,t=2,p=1$tEB1kuocF3vERfNVqAbIEoVHi7KKBwUjz4qtKS4FcuE$P4C7X97tzRkl+fMrYp3KOSyoWdd6GfJT7HoyHUr4ueY', '2026-12-15 12:00:00+07', NULL);
INSERT INTO public.siswa (nis, nama, kelas, password, kabar_dibaca_pada, uid_kartu) VALUES ('0051234501', 'Adi Pratama', 'XII RPL 1', '$argon2id$v=19$m=65536,t=2,p=1$O88k2XuWu/kDe7kzbBxbLQeCKAYjC+Vt9by8KDn5JFw$wBEc3/meEpnM1S4Z92R5Qj+r/aXfJ7PtYqRCS0jW01U', '2026-12-15 12:00:00+07', '01:02:03:04');
INSERT INTO public.siswa (nis, nama, kelas, password, kabar_dibaca_pada, uid_kartu) VALUES ('0051234502', 'Bunga Lestari', 'XII RPL 2', '$argon2id$v=19$m=65536,t=2,p=1$bKKUt2RrNa1WVt3i00KDdp48F2lAlaqqvSM0gdpE7y4$HZCxTff0oyw6HmS4cNtfxCZh6+M9NfAAqx/AHcBAq/k', '2026-12-15 12:00:00+07', '11:22:33:44');


--
-- Name: admin_id_admin_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admin_id_admin_seq', 1, true);


--
-- Name: aspirasi_id_aspirasi_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.aspirasi_id_aspirasi_seq', 15, true);


--
-- Name: gedung_id_gedung_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.gedung_id_gedung_seq', 2, true);


--
-- Name: histori_aspirasi_id_histori_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.histori_aspirasi_id_histori_seq', 31, true);


--
-- Name: input_aspirasi_id_pelaporan_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.input_aspirasi_id_pelaporan_seq', 15, true);


--
-- Name: kategori_id_kategori_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.kategori_id_kategori_seq', 5, true);


--
-- Name: perangkat_id_perangkat_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.perangkat_id_perangkat_seq', 1, false);


--
-- Name: ruangan_id_ruangan_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ruangan_id_ruangan_seq', 52, true);


--
-- Name: admin admin_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin
    ADD CONSTRAINT admin_pkey PRIMARY KEY (id_admin);


--
-- Name: admin admin_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin
    ADD CONSTRAINT admin_username_key UNIQUE (username);


--
-- Name: aspirasi aspirasi_id_pelaporan_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aspirasi
    ADD CONSTRAINT aspirasi_id_pelaporan_key UNIQUE (id_pelaporan);


--
-- Name: aspirasi aspirasi_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aspirasi
    ADD CONSTRAINT aspirasi_pkey PRIMARY KEY (id_aspirasi);


--
-- Name: dukungan dukungan_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dukungan
    ADD CONSTRAINT dukungan_pkey PRIMARY KEY (id_aspirasi, nis);


--
-- Name: gedung gedung_nama_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gedung
    ADD CONSTRAINT gedung_nama_key UNIQUE (nama);


--
-- Name: gedung gedung_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gedung
    ADD CONSTRAINT gedung_pkey PRIMARY KEY (id_gedung);


--
-- Name: histori_aspirasi histori_aspirasi_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.histori_aspirasi
    ADD CONSTRAINT histori_aspirasi_pkey PRIMARY KEY (id_histori);


--
-- Name: input_aspirasi input_aspirasi_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.input_aspirasi
    ADD CONSTRAINT input_aspirasi_pkey PRIMARY KEY (id_pelaporan);


--
-- Name: kategori kategori_ket_kategori_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.kategori
    ADD CONSTRAINT kategori_ket_kategori_key UNIQUE (ket_kategori);


--
-- Name: kategori kategori_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.kategori
    ADD CONSTRAINT kategori_pkey PRIMARY KEY (id_kategori);


--
-- Name: migrasi migrasi_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrasi
    ADD CONSTRAINT migrasi_pkey PRIMARY KEY (nama_file);


--
-- Name: perangkat perangkat_id_ruangan_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.perangkat
    ADD CONSTRAINT perangkat_id_ruangan_key UNIQUE (id_ruangan);


--
-- Name: perangkat perangkat_kunci_hash_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.perangkat
    ADD CONSTRAINT perangkat_kunci_hash_key UNIQUE (kunci_hash);


--
-- Name: perangkat perangkat_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.perangkat
    ADD CONSTRAINT perangkat_pkey PRIMARY KEY (id_perangkat);


--
-- Name: ruangan ruangan_id_gedung_lantai_sisi_urutan_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ruangan
    ADD CONSTRAINT ruangan_id_gedung_lantai_sisi_urutan_key UNIQUE (id_gedung, lantai, sisi, urutan) DEFERRABLE INITIALLY DEFERRED;


--
-- Name: ruangan ruangan_id_gedung_nama_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ruangan
    ADD CONSTRAINT ruangan_id_gedung_nama_key UNIQUE (id_gedung, nama);


--
-- Name: ruangan ruangan_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ruangan
    ADD CONSTRAINT ruangan_pkey PRIMARY KEY (id_ruangan);


--
-- Name: siswa siswa_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.siswa
    ADD CONSTRAINT siswa_pkey PRIMARY KEY (nis);


--
-- Name: siswa siswa_uid_kartu_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.siswa
    ADD CONSTRAINT siswa_uid_kartu_key UNIQUE (uid_kartu);


--
-- Name: idx_aspirasi_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_aspirasi_status ON public.aspirasi USING btree (status);


--
-- Name: idx_dukungan_siswa; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dukungan_siswa ON public.dukungan USING btree (nis);


--
-- Name: idx_histori_aspirasi; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_histori_aspirasi ON public.histori_aspirasi USING btree (id_aspirasi, dibuat_pada);


--
-- Name: idx_input_kategori; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_input_kategori ON public.input_aspirasi USING btree (id_kategori, dibuat_pada DESC);


--
-- Name: idx_input_ruangan; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_input_ruangan ON public.input_aspirasi USING btree (id_ruangan);


--
-- Name: idx_input_siswa; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_input_siswa ON public.input_aspirasi USING btree (nis, dibuat_pada DESC);


--
-- Name: idx_input_tanggal; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_input_tanggal ON public.input_aspirasi USING btree (dibuat_pada DESC);


--
-- Name: aspirasi aspirasi_id_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aspirasi
    ADD CONSTRAINT aspirasi_id_admin_fkey FOREIGN KEY (id_admin) REFERENCES public.admin(id_admin);


--
-- Name: aspirasi aspirasi_id_pelaporan_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.aspirasi
    ADD CONSTRAINT aspirasi_id_pelaporan_fkey FOREIGN KEY (id_pelaporan) REFERENCES public.input_aspirasi(id_pelaporan) ON DELETE CASCADE;


--
-- Name: dukungan dukungan_id_aspirasi_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dukungan
    ADD CONSTRAINT dukungan_id_aspirasi_fkey FOREIGN KEY (id_aspirasi) REFERENCES public.aspirasi(id_aspirasi) ON DELETE CASCADE;


--
-- Name: dukungan dukungan_nis_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dukungan
    ADD CONSTRAINT dukungan_nis_fkey FOREIGN KEY (nis) REFERENCES public.siswa(nis) ON DELETE CASCADE;


--
-- Name: histori_aspirasi histori_aspirasi_id_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.histori_aspirasi
    ADD CONSTRAINT histori_aspirasi_id_admin_fkey FOREIGN KEY (id_admin) REFERENCES public.admin(id_admin);


--
-- Name: histori_aspirasi histori_aspirasi_id_aspirasi_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.histori_aspirasi
    ADD CONSTRAINT histori_aspirasi_id_aspirasi_fkey FOREIGN KEY (id_aspirasi) REFERENCES public.aspirasi(id_aspirasi) ON DELETE CASCADE;


--
-- Name: input_aspirasi input_aspirasi_id_kategori_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.input_aspirasi
    ADD CONSTRAINT input_aspirasi_id_kategori_fkey FOREIGN KEY (id_kategori) REFERENCES public.kategori(id_kategori);


--
-- Name: input_aspirasi input_aspirasi_id_ruangan_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.input_aspirasi
    ADD CONSTRAINT input_aspirasi_id_ruangan_fkey FOREIGN KEY (id_ruangan) REFERENCES public.ruangan(id_ruangan);


--
-- Name: input_aspirasi input_aspirasi_nis_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.input_aspirasi
    ADD CONSTRAINT input_aspirasi_nis_fkey FOREIGN KEY (nis) REFERENCES public.siswa(nis);


--
-- Name: perangkat perangkat_id_ruangan_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.perangkat
    ADD CONSTRAINT perangkat_id_ruangan_fkey FOREIGN KEY (id_ruangan) REFERENCES public.ruangan(id_ruangan) ON DELETE CASCADE;


--
-- Name: ruangan ruangan_id_gedung_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ruangan
    ADD CONSTRAINT ruangan_id_gedung_fkey FOREIGN KEY (id_gedung) REFERENCES public.gedung(id_gedung);


--
-- PostgreSQL database dump complete
--


