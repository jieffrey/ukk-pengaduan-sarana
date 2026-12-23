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
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS '';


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
    diperbarui_pada timestamp with time zone DEFAULT now() NOT NULL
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
    lokasi character varying(50) NOT NULL,
    ket character varying(500) NOT NULL,
    foto character varying(255),
    dibuat_pada timestamp with time zone DEFAULT now() NOT NULL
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
-- Name: siswa; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.siswa (
    nis character varying(10) NOT NULL,
    nama character varying(100) NOT NULL,
    kelas character varying(10) NOT NULL,
    password character varying(255) NOT NULL,
    CONSTRAINT siswa_nis_check CHECK (((nis)::text ~ '^[0-9]+$'::text))
);


--
-- Data for Name: admin; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.admin (id_admin, username, nama, password) OVERRIDING SYSTEM VALUE VALUES (1, 'admin', 'Petugas Sarana', '$argon2id$v=19$m=65536,t=2,p=1$kYUDbApFQ2nFXHwcg1CZ1IQmYAZ1CMTcUolJyjOdQ5E$swjinxh77Rbt3+sA9nlo1294I+6W10vuO1uB0O9B6R4');


--
-- Data for Name: aspirasi; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (1, 1, 1, 'Selesai', 'AC sudah tidak menetes.', '2026-11-08 14:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (2, 2, 1, 'Selesai', 'Dua lampu sudah diganti.', '2026-11-08 11:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (3, 3, 1, 'Proses', 'Proyektor dibawa ke tempat servis.', '2026-11-21 10:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (4, 4, NULL, 'Menunggu', NULL, '2026-11-14 09:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (5, 5, 1, 'Selesai', 'Tiga kursi sudah diganti.', '2026-11-19 09:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (6, 6, 1, 'Selesai', 'Keran sudah diganti.', '2026-11-24 10:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (7, 7, NULL, 'Menunggu', NULL, '2026-11-27 13:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (8, 8, 1, 'Selesai', 'Fitting lampu sudah diganti.', '2026-12-05 14:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (9, 9, 1, 'Selesai', 'Kabel HDMI sudah diganti.', '2026-12-06 10:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (10, 10, 1, 'Proses', 'Meja akan dilas hari Jumat.', '2026-12-10 11:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (11, 11, 1, 'Proses', 'Remote pengganti sudah dipesan.', '2026-12-17 09:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (12, 12, NULL, 'Menunggu', NULL, '2026-12-14 10:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (13, 13, 1, 'Selesai', 'Gagang pintu sudah dipasang lagi.', '2026-12-17 13:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (14, 14, NULL, 'Menunggu', NULL, '2026-12-19 09:00:00+07');
INSERT INTO public.aspirasi (id_aspirasi, id_pelaporan, id_admin, status, feedback, diperbarui_pada) OVERRIDING SYSTEM VALUE VALUES (15, 15, NULL, 'Menunggu', NULL, '2026-12-21 08:00:00+07');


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
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (21, 9, 1, 'Selesai', 'Kabel HDMI sudah diganti.', '2026-12-06 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (22, 10, NULL, 'Menunggu', NULL, '2026-12-07 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (23, 10, 1, 'Proses', 'Meja akan dilas hari Jumat.', '2026-12-10 11:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (24, 11, NULL, 'Menunggu', NULL, '2026-12-11 08:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (25, 11, 1, 'Proses', 'Remote pengganti sudah dipesan.', '2026-12-12 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (26, 11, 1, 'Proses', 'Remote dikirim dari toko.', '2026-12-17 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (27, 12, NULL, 'Menunggu', NULL, '2026-12-14 10:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (28, 13, NULL, 'Menunggu', NULL, '2026-12-15 07:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (29, 13, 1, 'Selesai', 'Gagang pintu sudah dipasang lagi.', '2026-12-17 13:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (30, 14, NULL, 'Menunggu', NULL, '2026-12-19 09:00:00+07');
INSERT INTO public.histori_aspirasi (id_histori, id_aspirasi, id_admin, status, catatan, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (31, 15, NULL, 'Menunggu', NULL, '2026-12-21 08:00:00+07');


--
-- Data for Name: input_aspirasi; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (1, '0051234501', 1, 'Kelas XII RPL 1', 'AC meneteskan air ke meja baris depan.', NULL, '2026-11-03 08:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (2, '0051234502', 2, 'Lab RPL 1', 'Dua lampu di baris belakang mati.', NULL, '2026-11-06 09:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (3, '0051234503', 3, 'Kelas XI TKJ 1', 'Gambar proyektor berbayang dan warnanya kuning.', NULL, '2026-11-11 07:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (4, '0051234504', 1, 'Kelas XI TKJ 2', 'AC menyala tapi tidak dingin.', NULL, '2026-11-14 09:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (5, '0051234505', 4, 'Kelas X RPL 1', 'Tiga kursi patah di bagian sandaran.', NULL, '2026-11-16 10:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (6, '0051234501', 5, 'Toilet lantai 2', 'Keran wastafel tidak bisa ditutup rapat.', NULL, '2026-11-22 12:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (7, '0051234502', 5, 'Perpustakaan', 'Stopkontak dekat meja baca tidak ada listriknya.', NULL, '2026-11-27 13:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (8, '0051234503', 2, 'Koridor lantai 1', 'Lampu koridor berkedip terus.', NULL, '2026-12-02 07:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (9, '0051234504', 3, 'Lab TKJ', 'Proyektor tidak terdeteksi lewat kabel HDMI.', NULL, '2026-12-04 08:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (10, '0051234505', 4, 'Kelas X RPL 1', 'Kaki meja guru goyang.', NULL, '2026-12-07 09:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (11, '0051234501', 1, 'Lab RPL 1', 'Remote AC hilang, suhu tidak bisa diatur.', NULL, '2026-12-11 08:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (12, '0051234502', 2, 'Kelas XII RPL 2', 'Lampu dekat papan tulis redup.', NULL, '2026-12-14 10:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (13, '0051234503', 5, 'Kelas XI TKJ 1', 'Gagang pintu kelas lepas.', NULL, '2026-12-15 07:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (14, '0051234504', 4, 'Aula', 'Beberapa kursi lipat macet dan sulit dibuka.', NULL, '2026-12-19 09:00:00+07');
INSERT INTO public.input_aspirasi (id_pelaporan, nis, id_kategori, lokasi, ket, foto, dibuat_pada) OVERRIDING SYSTEM VALUE VALUES (15, '0051234505', 1, 'Lab TKJ', 'AC berbunyi keras saat dinyalakan.', NULL, '2026-12-21 08:00:00+07');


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

INSERT INTO public.migrasi (nama_file, dijalankan_pada) VALUES ('001_init.sql', '2026-12-24 01:41:51.137511+07');


--
-- Data for Name: siswa; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.siswa (nis, nama, kelas, password) VALUES ('0051234501', 'Adi Pratama', 'XII RPL 1', '$argon2id$v=19$m=65536,t=2,p=1$YEebqiARD1J0f6u6KGS0Ue9u0/gf1nbaE7yxMJLdB0s$4HdSzdufxHwhE6WOPqDPlLJYpogtmyoJvRrS7wzclFY');
INSERT INTO public.siswa (nis, nama, kelas, password) VALUES ('0051234502', 'Bunga Lestari', 'XII RPL 2', '$argon2id$v=19$m=65536,t=2,p=1$KNgs9Fp5rM7AeCip4M1lXzwkPRC5zN9/TLGN8a2x0Pw$YKu+hLUAM9n8Z1xdBcAC6VJ4jSiijNs5uYhH2fMCf2o');
INSERT INTO public.siswa (nis, nama, kelas, password) VALUES ('0051234503', 'Cahyo Nugroho', 'XI TKJ 1', '$argon2id$v=19$m=65536,t=2,p=1$IHNHqGxKutTJrsG4ZZT9R8QVgOV7BAn921k/vzidcLI$72FpZvjAIvwF4g2iBLNWGOQM86tjq7iCnjptqXtN/Nc');
INSERT INTO public.siswa (nis, nama, kelas, password) VALUES ('0051234504', 'Dewi Anggraini', 'XI TKJ 2', '$argon2id$v=19$m=65536,t=2,p=1$EYnVG0iQRcy1yy16JTxfBf2wFk0WAgza8lfFf7gI2Cw$+blEB5wRRsKQ/ZOBAFOA8A0LgGfh1YW8PzF1P+r8/oA');
INSERT INTO public.siswa (nis, nama, kelas, password) VALUES ('0051234505', 'Eka Saputra', 'X RPL 1', '$argon2id$v=19$m=65536,t=2,p=1$gjK5O2gcWAsMG3fd0x18F3bWCY7GYYbNJdS7BH0LTXk$BFWtEIu82OM4m6ubwsl5PJG8poawbKERsvRE4Us4r3g');


--
-- Name: admin_id_admin_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admin_id_admin_seq', 1, true);


--
-- Name: aspirasi_id_aspirasi_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.aspirasi_id_aspirasi_seq', 15, true);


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
-- Name: siswa siswa_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.siswa
    ADD CONSTRAINT siswa_pkey PRIMARY KEY (nis);


--
-- Name: idx_aspirasi_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_aspirasi_status ON public.aspirasi USING btree (status);


--
-- Name: idx_histori_aspirasi; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_histori_aspirasi ON public.histori_aspirasi USING btree (id_aspirasi, dibuat_pada);


--
-- Name: idx_input_kategori; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_input_kategori ON public.input_aspirasi USING btree (id_kategori, dibuat_pada DESC);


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
-- Name: input_aspirasi input_aspirasi_nis_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.input_aspirasi
    ADD CONSTRAINT input_aspirasi_nis_fkey FOREIGN KEY (nis) REFERENCES public.siswa(nis);


--
-- PostgreSQL database dump complete
--


