<?php

namespace App\Http\Controllers;

use App\Models\Jadwal;
use Illuminate\Http\Request;

class JadwalController extends Controller
{
    // GET semua jadwal
    public function index()
    {
        return response()->json(Jadwal::with(['mapel', 'guru'])->get());
    }

    // TAMBAH jadwal
    public function store(Request $request)
    {
        $request->validate([
            'kelas_id'    => 'required|exists:kelas,id_kelas',
            'hari'        => 'required|string|max:20',
            'mapel_id'    => 'required|exists:mapel,id_mapel',
            'guru_id'     => 'required|exists:guru,id_guru',
            'jam_mulai'   => 'required',
            'jam_selesai' => 'required|after:jam_mulai',
        ]);

        // irisan waktu: mulai < selesai_lain DAN selesai > mulai_lain
        $irisan = fn ($q) => $q->where('jam_mulai', '<', $request->jam_selesai)
            ->where('jam_selesai', '>', $request->jam_mulai);

        // bentrok di kelas yang sama
        $bentrokKelas = Jadwal::where('kelas_id', $request->kelas_id)
            ->where('hari', $request->hari)
            ->where($irisan)
            ->exists();

        if ($bentrokKelas) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Jadwal bentrok',
            ], 422);
        }

        // guru yang sama tidak boleh mengajar di dua kelas pada jam yang sama
        $bentrokGuru = Jadwal::where('guru_id', $request->guru_id)
            ->where('hari', $request->hari)
            ->where($irisan)
            ->exists();

        if ($bentrokGuru) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Guru sudah mengajar di kelas lain pada jam tersebut',
            ], 422);
        }

        Jadwal::create([
            'kelas_id'    => $request->kelas_id,
            'hari'        => $request->hari,
            'mapel_id'    => $request->mapel_id,
            'guru_id'     => $request->guru_id,
            'jam_mulai'   => $request->jam_mulai,
            'jam_selesai' => $request->jam_selesai,
        ]);

        return response()->json(['status' => 'success']);
    }

    // DELETE 1 jadwal
    public function destroy($id)
    {
        $jadwal = Jadwal::find($id);

        if (!$jadwal) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $jadwal->delete();

        return response()->json(['status' => 'success']);
    }

    // RESET jadwal per kelas
    public function reset(Request $request)
    {
        $request->validate([
            'kelas_id' => 'required',
        ]);

        Jadwal::where('kelas_id', $request->kelas_id)->delete();

        return response()->json(['status' => 'success']);
    }
}
