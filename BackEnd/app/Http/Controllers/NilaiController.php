<?php

namespace App\Http\Controllers;

use App\Models\Nilai;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class NilaiController extends Controller
{
    // ambil semua nilai
    public function index()
    {
        return response()->json(
            Nilai::with(['siswa', 'kelas', 'mapel'])->get()
        );
    }

    // simpan nilai (nilai yang sudah ada dilewati)
    public function store(Request $request)
    {
        $request->validate([
            'id_siswa'            => 'required|exists:siswa,id_siswa',
            'id_kelas'            => 'required|exists:kelas,id_kelas',
            'nilaiList'           => 'required|array|min:1',
            'nilaiList.*.id_mapel' => 'required|exists:mapel,id_mapel',
            'nilaiList.*.nilai'   => 'nullable|integer|min:0|max:100',
        ]);

        $saved = [];
        $skipped = [];

        DB::transaction(function () use ($request, &$saved, &$skipped) {
            foreach ($request->nilaiList as $item) {
                // skip kalau kosong
                if (!isset($item['nilai']) || $item['nilai'] === '') {
                    continue;
                }

                $exists = Nilai::where('id_siswa', $request->id_siswa)
                    ->where('id_mapel', $item['id_mapel'])
                    ->where('id_kelas', $request->id_kelas)
                    ->exists();

                if ($exists) {
                    $skipped[] = ['id_mapel' => $item['id_mapel'], 'message' => 'Sudah ada'];
                    continue;
                }

                $saved[] = Nilai::create([
                    'id_siswa' => $request->id_siswa,
                    'id_kelas' => $request->id_kelas,
                    'id_mapel' => $item['id_mapel'],
                    'nilai'    => $item['nilai'],
                ]);
            }
        });

        return response()->json([
            'status'  => 'success',
            'message' => 'Proses selesai',
            'saved'   => $saved,
            'skipped' => $skipped,
        ]);
    }

    // UPDATE NILAI
    public function update(Request $request, $id)
    {
        $request->validate([
            'nilai' => 'required|integer|min:0|max:100',
        ]);

        $nilai = Nilai::find($id);

        if (!$nilai) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $nilai->update(['nilai' => $request->nilai]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Nilai berhasil diupdate',
            'data'    => $nilai,
        ]);
    }

    public function destroy($id)
    {
        $nilai = Nilai::find($id);

        if (!$nilai) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $nilai->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Nilai berhasil dihapus',
        ]);
    }

    public function rekapPerKelas()
    {
        $data = Nilai::selectRaw('id_kelas, COUNT(DISTINCT id_siswa) as total')
            ->with('kelas')
            ->groupBy('id_kelas')
            ->get()
            ->map(function ($item) {
                return [
                    'kelas' => $item->kelas->nama_kelas ?? 'Unknown',
                    'total' => $item->total,
                ];
            });

        return response()->json($data);
    }

    public function rekapPerSiswa()
    {
        $data = Nilai::with(['siswa', 'mapel', 'kelas'])
            ->get()
            ->groupBy(['id_siswa', 'id_mapel'])
            ->map(function ($items) {
                return $items->map(function ($group) {
                    $first = $group->first();

                    return [
                        'id_siswa'       => $first->id_siswa,
                        'nama_siswa'     => $first->siswa->nama_siswa ?? '-',
                        'mata_pelajaran' => $first->mapel->mapel ?? '-',
                        'kelas'          => $first->kelas->nama_kelas ?? '-',
                        'nilai'          => $group->avg('nilai'),
                    ];
                });
            })
            ->flatten(1)
            ->values();

        return response()->json($data);
    }
}
