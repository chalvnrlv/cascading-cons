
export interface Pegawai {
  nip: string;
  nama: string;
  kode_ao: string;
}

export interface Nasabah {
  id: number;
  nama_nasabah: string;
  pipeline_pembiayaan: number;
  realisasi_pembiayaan: number;
  skim_pembiayaan: string;
  topup: boolean;
  new: boolean;
  jenis_usaha: string;
  pegawai_nip: string;
}

export interface TrackingBerkas {
  ID: number;
  tgl_checklist: string | null;
  tgl_pembiayaan: string | null;
  komite_l: boolean;
  komite_t: boolean;
  realisasi_pembiayaan: string | null;
  nasabah_id: number;
  nasabah_pegawai_nip: string;
}

export type NasabahWithTracking = Nasabah & {
    tracking?: TrackingBerkas;
};

export type PegawaiWithNasabah = Pegawai & {
    nasabahs: NasabahWithTracking[];
};

export interface LatestProgress {
    status: string;
    date: string;
}