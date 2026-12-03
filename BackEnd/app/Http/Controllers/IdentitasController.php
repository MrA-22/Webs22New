<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Identitas;
use App\Models\Guru;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class IdentitasController extends Controller
{
    // GET identitas sekolah
    public function index()
    {
        $data = Identitas::first();

        if (!$data) {
            return response()->json([
                'email' => '',
                'alamat_sekolah' => '',
                'noponsel' => ''
            ]);
        }

        return response()->json($data);
    }

    // UPDATE identitas + set kepala sekolah
    public function update(Request $request)
    {
        // Validasi di luar try/catch: error validasi tetap 422, bukan 500
        $request->validate([
            'nama_sekolah'   => 'required',
            'nuptk'          => 'required',
            'alamat_sekolah' => 'required',
            'email'          => 'nullable|email',
            'noponsel'       => 'nullable|string|max:20',
            'tahun_ajaran'   => 'required',
            'semester'       => 'required',
        ]);

        // Cari guru lebih dulu, sebelum transaksi dibuka
        $guru = Guru::where('nuptk', (string) $request->nuptk)->first();

        if (!$guru) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Guru tidak ditemukan',
            ], 404);
        }

        try {
            DB::transaction(function () use ($request, $guru) {
                $data = Identitas::first() ?? new Identitas();

                $data->nama_sekolah   = $request->nama_sekolah;
                $data->namakp_sekolah = $guru->nama_guru;
                $data->nuptkkp        = (string) $request->nuptk;
                $data->alamat_sekolah = $request->alamat_sekolah;
                $data->email          = $request->email;
                $data->noponsel       = $request->noponsel;
                $data->tahun_ajaran   = $request->tahun_ajaran;
                $data->semester       = $request->semester;
                $data->save();

                // reset jabatan lama, lalu tetapkan kepala sekolah baru
                Guru::where('jabatan', 'Kepala Sekolah')->update(['jabatan' => 'Guru']);
                $guru->jabatan = 'Kepala Sekolah';
                $guru->save();
            });

            return response()->json([
                'status'  => 'success',
                'message' => 'Identitas berhasil diupdate',
            ]);
        } catch (\Throwable $e) {
            Log::error('Update identitas gagal: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'Gagal menyimpan identitas',
            ], 500);
        }
    }
}
