-- Created by Vertabelo (http://vertabelo.com)
-- Last modification date: 2025-08-19 03:22:46.709

-- tables
-- Table: nasabah
CREATE TABLE nasabah (
    id int  NOT NULL,
    nama_nasabah varchar(50)  NOT NULL,
    pipeline_pembiayaan int  NOT NULL,
    realisasi_pembiayaan int  NOT NULL,
    skim_pembiayaan varchar(30)  NOT NULL,
    topup boolean  NOT NULL,
    new boolean  NOT NULL,
    jenis_usaha int  NOT NULL,
    pegawai_nip varchar(8)  NOT NULL,
    CONSTRAINT nasabah_pk PRIMARY KEY (id,pegawai_nip)
);

-- Table: pegawai
CREATE TABLE pegawai (
    nip varchar(8)  NOT NULL,
    nama varchar(50)  NOT NULL,
    kode_ao varchar(2)  NOT NULL,
    CONSTRAINT pegawai_pk PRIMARY KEY (nip)
);

-- Table: tracking_berkas
CREATE TABLE tracking_berkas (
    ID int  NOT NULL,
    tgl_checklist date  NOT NULL,
    tgl_pembiayaan date  NOT NULL,
    komite_l boolean  NOT NULL,
    komite_t boolean  NOT NULL,
    realisasi_pembiayaan date  NOT NULL,
    nasabah_id int  NOT NULL,
    nasabah_pegawai_nip varchar(8)  NOT NULL,
    CONSTRAINT tracking_berkas_pk PRIMARY KEY (ID)
);

-- foreign keys
-- Reference: nasabah_pegawai (table: nasabah)
ALTER TABLE nasabah ADD CONSTRAINT nasabah_pegawai FOREIGN KEY nasabah_pegawai (pegawai_nip)
    REFERENCES pegawai (nip);

-- Reference: tracking_berkas_nasabah (table: tracking_berkas)
ALTER TABLE tracking_berkas ADD CONSTRAINT tracking_berkas_nasabah FOREIGN KEY tracking_berkas_nasabah (nasabah_id,nasabah_pegawai_nip)
    REFERENCES nasabah (id,pegawai_nip);

-- End of file.

