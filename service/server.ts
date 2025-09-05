import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import pool from './db.ts';
import type { ResultSetHeader } from 'mysql2/promise';
import * as XLSX from 'xlsx';

dotenv.config();

const app = express();
const PORT = process.env.SERVER_PORT || 6306;

app.use(cors());
app.use(express.json());

// --- API Endpoints ---

// GET all initial data (Optimized with JOIN to prevent N+1 query problem)
app.get('/api/data', async (req, res) => {
    try {
        const query = `
            SELECT 
                p.nip as pegawai_nip, p.nama as pegawai_nama, p.kode_ao,
                n.id as nasabah_id, n.nama_nasabah, n.pipeline_pembiayaan, n.realisasi_pembiayaan as nasabah_realisasi, n.skim_pembiayaan, n.topup, n.new, n.perusahaan,
                t.ID as tracking_ID, t.tgl_checklist, t.tgl_pembiayaan, t.komite_l, t.komite_t, t.realisasi_pembiayaan as tracking_realisasi
            FROM 
                pegawai p
            LEFT JOIN 
                nasabah n ON p.nip = n.pegawai_nip
            LEFT JOIN 
                tracking_berkas t ON n.id = t.nasabah_id AND n.pegawai_nip = t.nasabah_pegawai_nip
            ORDER BY p.nip, n.id;
        `;
        const [rows] = await pool.query(query) as [any[], any];

        const pegawaiMap = new Map();
        const nasabahMap = new Map();
        const trackingList: any[] = [];

        rows.forEach(row => {
            // Populate Pegawai
            if (!pegawaiMap.has(row.pegawai_nip)) {
                pegawaiMap.set(row.pegawai_nip, {
                    nip: row.pegawai_nip,
                    nama: row.pegawai_nama,
                    kode_ao: row.kode_ao
                });
            }

            // Populate Nasabah (if exists)
            if (row.nasabah_id && !nasabahMap.has(row.nasabah_id)) {
                nasabahMap.set(row.nasabah_id, {
                    id: row.nasabah_id,
                    nama_nasabah: row.nama_nasabah,
                    pipeline_pembiayaan: row.pipeline_pembiayaan,
                    realisasi_pembiayaan: row.nasabah_realisasi,
                    skim_pembiayaan: row.skim_pembiayaan,
                    topup: !!row.topup,
                    'new': !!row.new,
                    perusahaan: row.perusahaan,
                    pegawai_nip: row.pegawai_nip
                });
            }
            
            // Populate Tracking (if exists)
            if (row.tracking_ID) {
                trackingList.push({
                    ID: row.tracking_ID,
                    tgl_checklist: row.tgl_checklist,
                    tgl_pembiayaan: row.tgl_pembiayaan,
                    komite_l: !!row.komite_l,
                    komite_t: !!row.komite_t,
                    realisasi_pembiayaan: row.tracking_realisasi,
                    nasabah_id: row.nasabah_id,
                    nasabah_pegawai_nip: row.pegawai_nip
                });
            }
        });

        res.json({
            pegawai: Array.from(pegawaiMap.values()),
            nasabah: Array.from(nasabahMap.values()),
            tracking: trackingList
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching data" });
    }
});

// --- PEGAWAI CRUD ---
app.post('/api/pegawai', async (req, res) => {
    const { nip, nama, kode_ao } = req.body;
    try {
        const [existing] = await pool.query("SELECT nip FROM pegawai WHERE nip = ?", [nip]) as [any[], any];
        if (existing.length > 0) {
            return res.status(409).json({ message: "NIP sudah ada. Gunakan NIP yang berbeda." });
        }
        await pool.query("INSERT INTO pegawai (nip, nama, kode_ao) VALUES (?, ?, ?)", [nip, nama, kode_ao]);
        res.status(201).json({ nip, nama, kode_ao });
    } catch (error) {
        res.status(500).json({ message: "Error creating pegawai" });
    }
});

app.put('/api/pegawai/:nip', async (req, res) => {
    const { nip } = req.params;
    const { nama, kode_ao } = req.body;
    try {
        await pool.query("UPDATE pegawai SET nama = ?, kode_ao = ? WHERE nip = ?", [nama, kode_ao, nip]);
        res.json({ message: "Pegawai updated" });
    } catch (error) {
        res.status(500).json({ message: "Error updating pegawai" });
    }
});

app.delete('/api/pegawai/:nip', async (req, res) => {
    const { nip } = req.params;
    try {
        const [nasabah] = await pool.query("SELECT id FROM nasabah WHERE pegawai_nip = ?", [nip]) as [any[], any];
        if (nasabah.length > 0) {
            return res.status(400).json({ message: 'Tidak dapat menghapus pegawai yang masih memiliki nasabah.' });
        }
        await pool.query("DELETE FROM pegawai WHERE nip = ?", [nip]);
        res.json({ message: "Pegawai deleted" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting pegawai" });
    }
});

app.post('/api/login', async (req, res) => {
    const { nip } = req.body;
    if (nip === 'admin') {
        // Handle admin login separately if needed, for now we return a generic admin user
        return res.json({ nip: 'admin', nama: 'Administrator', kode_ao: 'ADM' });
    }
    try {
        const [rows] = await pool.query("SELECT * FROM pegawai WHERE nip = ?", [nip]);
        const users = rows as any[];
        if (users.length > 0) {
            res.json(users[0]);
        } else {
            res.status(404).json({ message: "NIP tidak ditemukan" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// CREATE Nasabah
app.post('/api/nasabah', async (req, res) => {
    const { nama_nasabah, pipeline_pembiayaan, realisasi_pembiayaan, skim_pembiayaan, topup, new: isNew, perusahaan, pegawai_nip } = req.body;
    try {
        const [result] = await pool.query(
            "INSERT INTO nasabah (nama_nasabah, pipeline_pembiayaan, realisasi_pembiayaan, skim_pembiayaan, topup, `new`, perusahaan, pegawai_nip) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [nama_nasabah, pipeline_pembiayaan, realisasi_pembiayaan || 0, skim_pembiayaan, topup, isNew, perusahaan, pegawai_nip]
        );
        const insertId = (result as any).insertId;
        res.status(201).json({ id: insertId, ...req.body });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error creating nasabah" });
    }
});

// UPDATE Nasabah
app.put('/api/nasabah/:id', async (req, res) => {
    const { id } = req.params;
    const { nama_nasabah, pipeline_pembiayaan, realisasi_pembiayaan, skim_pembiayaan, topup, new: isNew, perusahaan, pegawai_nip } = req.body;
    try {
        await pool.query(
            "UPDATE nasabah SET nama_nasabah = ?, pipeline_pembiayaan = ?, realisasi_pembiayaan = ?, skim_pembiayaan = ?, topup = ?, `new` = ?, perusahaan = ? WHERE id = ? AND pegawai_nip = ?",
            [nama_nasabah, pipeline_pembiayaan, realisasi_pembiayaan, skim_pembiayaan, topup, isNew, perusahaan, id, pegawai_nip]
        );
        res.json({ message: "Nasabah updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error updating nasabah" });
    }
});

// DELETE Nasabah
app.delete('/api/nasabah/:id/:nip', async (req, res) => {
    const { id, nip } = req.params;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        // Tracking data is deleted automatically by ON DELETE CASCADE
        await connection.query("DELETE FROM nasabah WHERE id = ? AND pegawai_nip = ?", [id, nip]);
        await connection.commit();
        res.json({ message: "Nasabah deleted successfully" });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: "Error deleting nasabah" });
    } finally {
        connection.release();
    }
});

// UPSERT (Update/Insert) Tracking
app.post('/api/tracking', async (req, res) => {
    const { ID, nasabah_id, nasabah_pegawai_nip, tgl_checklist, tgl_pembiayaan, komite_l, komite_t, realisasi_pembiayaan } = req.body;
    
    // Convert empty strings to null for date fields
    const checklistDate = tgl_checklist || null;
    const pembiayaanDate = tgl_pembiayaan || null;
    const realisasiDate = realisasi_pembiayaan || null;

    try {
        // Check if tracking data for this nasabah already exists
        const [rows] = await pool.query("SELECT ID FROM tracking_berkas WHERE nasabah_id = ? AND nasabah_pegawai_nip = ?", [nasabah_id, nasabah_pegawai_nip]);
        const existing = rows as any[];

        if (existing.length > 0) {
            // UPDATE
            const existingId = existing[0].ID;
            await pool.query(
                "UPDATE tracking_berkas SET tgl_checklist = ?, tgl_pembiayaan = ?, komite_l = ?, komite_t = ?, realisasi_pembiayaan = ? WHERE ID = ?",
                [checklistDate, pembiayaanDate, komite_l, komite_t, realisasiDate, existingId]
            );
        } else {
            // INSERT
            await pool.query(
                "INSERT INTO tracking_berkas (nasabah_id, nasabah_pegawai_nip, tgl_checklist, tgl_pembiayaan, komite_l, komite_t, realisasi_pembiayaan) VALUES (?, ?, ?, ?, ?, ?, ?)",
                [nasabah_id, nasabah_pegawai_nip, checklistDate, pembiayaanDate, komite_l, komite_t, realisasiDate]
            );
        }
        res.json({ message: "Tracking updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error updating tracking" });
    }
});

// DOWNLOAD Excel Report
app.get('/api/download-report', async (req, res) => {
    const { month, year } = req.query;
    
    if (!month || !year) {
        return res.status(400).json({ message: "Month and year are required" });
    }

    const monthParam = Array.isArray(month) ? month[0] : month;
    const yearParam = Array.isArray(year) ? year[0] : year;

    try {
        // Query untuk mendapatkan data laporan berdasarkan bulan dan tahun
        const query = `
            SELECT 
                p.nip as pegawai_nip, p.nama as pegawai_nama, p.kode_ao,
                n.id as nasabah_id, n.nama_nasabah, n.pipeline_pembiayaan, 
                n.realisasi_pembiayaan, n.skim_pembiayaan,
                t.tgl_checklist, t.tgl_pembiayaan, t.realisasi_pembiayaan as tracking_realisasi
            FROM pegawai p
            LEFT JOIN nasabah n ON p.nip = n.pegawai_nip
            LEFT JOIN tracking_berkas t ON n.id = t.nasabah_id AND n.pegawai_nip = t.nasabah_pegawai_nip
            WHERE (
                (t.tgl_checklist IS NOT NULL AND MONTH(t.tgl_checklist) = ? AND YEAR(t.tgl_checklist) = ?) OR
                (t.tgl_pembiayaan IS NOT NULL AND MONTH(t.tgl_pembiayaan) = ? AND YEAR(t.tgl_pembiayaan) = ?) OR
                (t.realisasi_pembiayaan IS NOT NULL AND MONTH(t.realisasi_pembiayaan) = ? AND YEAR(t.realisasi_pembiayaan) = ?)
            )
            ORDER BY p.nip, n.id;
        `;
        
        const [rows] = await pool.query(query, [monthParam, yearParam, monthParam, yearParam, monthParam, yearParam]) as [any[], any];

        // Group data by pegawai
        const pegawaiData = new Map();
        
        rows.forEach(row => {
            if (!pegawaiData.has(row.pegawai_nip)) {
                pegawaiData.set(row.pegawai_nip, {
                    pegawai: {
                        nip: row.pegawai_nip,
                        nama: row.pegawai_nama,
                        kode_ao: row.kode_ao
                    },
                    nasabah: []
                });
            }
            
            if (row.nasabah_id) {
                pegawaiData.get(row.pegawai_nip).nasabah.push({
                    nama_nasabah: row.nama_nasabah,
                    pipeline_pembiayaan: row.pipeline_pembiayaan || 0,
                    skim_pembiayaan: row.skim_pembiayaan || '',
                    tgl_pembiayaan: row.tgl_pembiayaan ? new Date(row.tgl_pembiayaan).toLocaleDateString('id-ID') : '',
                    realisasi_pembiayaan: row.realisasi_pembiayaan || 0 // Gunakan realisasi_pembiayaan dari tabel NASABAH
                });
            }
        });

        // Create workbook
        const workbook = XLSX.utils.book_new();
        
        // Month names array
        const monthNames = ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI',
                          'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'];
        
        // Create single worksheet with all data
        const worksheetData: any[][] = [];
        const mergeRanges: any[] = [];
        
        // Header row 1 - Merged title
        worksheetData.push(['HOT PIPELINE KCS GRESIK', '', '', '', '', '']);
        mergeRanges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }); // Merge A1:F1
        
        // Header row 2 - Month and Year
        worksheetData.push([`${monthNames[parseInt(monthParam as string) - 1]} ${yearParam}`, '', '', '', '', '']);
        mergeRanges.push({ s: { r: 1, c: 0 }, e: { r: 1, c: 5 } }); // Merge A2:F2
        
        // Header row 3 - Column headers
        worksheetData.push(['NO', 'NAMA NASABAH', 'NOM PIPELINE', 'SKIM', 'TGL. RENCANA REAL', 'NOM REAL']);
        
        let currentRowIndex = 3; // Start after headers
        let nasabahCounter = 1; // Global counter for all nasabah
        
        // Add data for each pegawai
        for (const [nip, data] of pegawaiData) {
            if (data.nasabah.length === 0) continue;
            
            // Calculate totals for this pegawai
            const totalPipeline = data.nasabah.reduce((sum: number, n: any) => sum + (n.pipeline_pembiayaan || 0), 0);
            const totalRealisasi = data.nasabah.reduce((sum: number, n: any) => sum + (n.realisasi_pembiayaan || 0), 0);
            
            // Add pegawai header row with summary format: Name (Category) | Total Pipeline | | | Total Real
            const pegawaiHeader = `${data.pegawai.nama.toUpperCase()} (${data.pegawai.kode_ao})`;
            worksheetData.push([
                pegawaiHeader, // A: Nama pegawai 
                '', // B: Part of merged cell A:B
                totalPipeline, // C: Total pipeline
                '', // D: Empty (part of merged D:E)
                '', // E: Empty (part of merged D:E) 
                totalRealisasi // F: Total realisasi
            ]);
            
            // Add merge ranges for pegawai header
            mergeRanges.push({ s: { r: currentRowIndex, c: 0 }, e: { r: currentRowIndex, c: 1 } }); // Merge A:B for name
            mergeRanges.push({ s: { r: currentRowIndex, c: 3 }, e: { r: currentRowIndex, c: 4 } }); // Merge D:E for empty space
            currentRowIndex++;
            
            // Add nasabah data for this pegawai
            data.nasabah.forEach((nasabah: any) => {
                worksheetData.push([
                    nasabahCounter,
                    nasabah.nama_nasabah.toUpperCase(), // Nama nasabah dalam huruf kapital
                    nasabah.pipeline_pembiayaan,
                    nasabah.skim_pembiayaan,
                    nasabah.tgl_pembiayaan || '0-Jan-1900', // Default jika tanggal kosong
                    nasabah.realisasi_pembiayaan
                ]);
                nasabahCounter++;
                currentRowIndex++;
            });
            
            // Add empty row between pegawai
            worksheetData.push(['', '', '', '', '', '']);
            currentRowIndex++;
        }
        
        // Create worksheet
        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
        
        // Apply all merge ranges
        worksheet['!merges'] = mergeRanges;
        
        // Set column widths
        worksheet['!cols'] = [
            { width: 5 },   // NO
            { width: 30 },  // NAMA NASABAH
            { width: 18 },  // NOM PIPELINE
            { width: 20 },  // SKIM
            { width: 18 },  // TGL. RENCANA REAL
            { width: 15 }   // NOM REAL
        ];
        
        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, `Laporan Pipeline ${monthNames[parseInt(monthParam as string) - 1]} ${yearParam}`);
        
        // Generate Excel file
        const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
        
        // Set response headers
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="Laporan_Pipeline_${monthNames[parseInt(monthParam as string) - 1]}_${yearParam}.xlsx"`);
        
        // Send file
        res.send(excelBuffer);
        
    } catch (error) {
        console.error('Error generating Excel report:', error);
        res.status(500).json({ message: "Error generating Excel report" });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});