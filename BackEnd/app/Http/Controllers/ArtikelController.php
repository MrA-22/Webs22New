<?php

namespace App\Http\Controllers;

use App\Models\Artikel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class ArtikelController extends Controller
{
    private const DIR = 'uploads/Foto_Artikel';

    private function fotoUrl(?string $file): ?string
    {
        return $file ? url(self::DIR . '/' . $file) : null;
    }

    private function simpanFoto($file): string
    {
        $nama = time() . '_' . bin2hex(random_bytes(3)) . '.' . $file->extension();
        $file->move(public_path(self::DIR), $nama);

        return $nama;
    }

    private function hapusFoto(?string $nama): void
    {
        if (!$nama) {
            return;
        }

        $path = public_path(self::DIR . '/' . $nama);

        if (File::exists($path)) {
            File::delete($path);
        }
    }

    private function aturan(): array
    {
        return [
            'judul'          => 'required|string|max:255',
            'penulis'        => 'required|string|max:110',
            'isi'            => 'required|string',
            'tanggal_upload' => 'nullable|date',
            'foto'           => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ];
    }

    public function index()
    {
        $data = Artikel::orderByDesc('tanggal_upload')->orderByDesc('id_artikel')->get();

        foreach ($data as $a) {
            $a->foto_url = $this->fotoUrl($a->foto_artikel);
        }

        return response()->json($data);
    }

    public function show($id)
    {
        $artikel = Artikel::find($id);

        if (!$artikel) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $artikel->foto_url = $this->fotoUrl($artikel->foto_artikel);

        return response()->json($artikel);
    }

    public function store(Request $request)
    {
        $valid = $request->validate($this->aturan());

        // Hanya field yang diizinkan (bukan $request->all())
        $data = [
            'judul'          => $valid['judul'],
            'penulis'        => $valid['penulis'],
            'isi'            => $valid['isi'],
            'tanggal_upload' => $valid['tanggal_upload'] ?? now(),
        ];

        if ($request->hasFile('foto')) {
            $data['foto_artikel'] = $this->simpanFoto($request->file('foto'));
        }

        $artikel = Artikel::create($data);
        $artikel->foto_url = $this->fotoUrl($artikel->foto_artikel);

        return response()->json([
            'status'  => 'success',
            'message' => 'Artikel berhasil ditambahkan',
            'data'    => $artikel,
        ]);
    }

    public function update(Request $request, $id)
    {
        $artikel = Artikel::find($id);

        if (!$artikel) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $valid = $request->validate($this->aturan());

        if ($request->hasFile('foto')) {
            $fotoBaru = $this->simpanFoto($request->file('foto'));
            $this->hapusFoto($artikel->foto_artikel);
            $artikel->foto_artikel = $fotoBaru;
        }

        $artikel->judul          = $valid['judul'];
        $artikel->penulis        = $valid['penulis'];
        $artikel->isi            = $valid['isi'];
        $artikel->tanggal_upload = $valid['tanggal_upload'] ?? $artikel->tanggal_upload;
        $artikel->save();

        $artikel->foto_url = $this->fotoUrl($artikel->foto_artikel);

        return response()->json([
            'status'  => 'success',
            'message' => 'Artikel berhasil diupdate',
            'data'    => $artikel,
        ]);
    }

    public function destroy($id)
    {
        $artikel = Artikel::find($id);

        if (!$artikel) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $this->hapusFoto($artikel->foto_artikel);
        $artikel->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Artikel berhasil dihapus',
        ]);
    }
}
