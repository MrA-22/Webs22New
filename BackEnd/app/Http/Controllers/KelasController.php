<?php

namespace App\Http\Controllers;

use App\Models\Kelas;
use Illuminate\Http\Request;

class KelasController extends Controller
{
    // GET semua data kelas
    public function index()
    {
        return response()->json(Kelas::all());
    }

    // TAMBAH KELAS
    public function store(Request $request)
    {
        $request->validate([
            'nama_kelas' => 'required|string|max:50|unique:kelas,nama_kelas',
        ]);

        $kelas = Kelas::create([
            'nama_kelas' => $request->nama_kelas,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Kelas berhasil ditambahkan',
            'data'    => $kelas,
        ]);
    }

    public function update(Request $request, $id)
    {
        $kelas = Kelas::find($id);

        if (!$kelas) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $request->validate([
            'nama_kelas' => 'sometimes|required|string|max:50',
            'wali_kelas' => 'nullable|string|max:100',
        ]);

        $kelas->update([
            'nama_kelas' => $request->nama_kelas ?? $kelas->nama_kelas,
            'wali_kelas' => $request->wali_kelas ?? $kelas->wali_kelas,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Kelas berhasil diupdate',
            'data'    => $kelas,
        ]);
    }
}
