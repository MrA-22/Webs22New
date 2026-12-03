<?php

namespace App\Http\Controllers;

use App\Models\Nilai;
use App\Models\Siswa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class SiswaController extends Controller
{
    private const DIR = 'uploads/Gambar_Siswa';

    private function fotoUrl(?string $file): ?string
    {
        return $file ? url('/' . self::DIR . '/' . $file) : null;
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

    private function aturan(?int $ignoreId = null): array
    {
        return [
            'nisn'          => ['required', 'max:20', Rule::unique('siswa', 'nisn')->ignore($ignoreId, 'id_siswa')],
            'nama'          => 'required|string|max:100',
            'tanggal_lahir' => 'required|date',
            'id_kelas'      => 'required|exists:kelas,id_kelas',
            'alamat'        => 'required|string',
            'nohp'          => 'required|max:15',
            'foto'          => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ];
    }

    public function index()
    {
        $data = Siswa::with('kelas')->get();

        // Satu query untuk semua siswa (sebelumnya satu query per siswa / N+1)
        $sudahNilai = Nilai::query()->distinct()->pluck('id_siswa')->flip();

        foreach ($data as $d) {
            $d->sudah_nilai = $sudahNilai->has($d->id_siswa);
            $d->foto_url = $this->fotoUrl($d->foto_siswa);
        }

        return response()->json($data);
    }

    public function show($id)
    {
        $siswa = Siswa::with('kelas')->find($id);

        if (!$siswa) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $siswa->foto_url = $this->fotoUrl($siswa->foto_siswa);

        return response()->json($siswa);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), $this->aturan());

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $fotoName = $request->hasFile('foto') ? $this->simpanFoto($request->file('foto')) : null;

        $siswa = Siswa::create([
            'nisn'       => $request->nisn,
            'nama_siswa' => $request->nama,
            'tgll_siswa' => $request->tanggal_lahir,
            'alamat'     => $request->alamat,
            'nohp_ortu'  => $request->nohp,
            'foto_siswa' => $fotoName,
            'id_kelas'   => $request->id_kelas,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Data berhasil ditambahkan',
            'data'    => $siswa,
        ]);
    }

    public function update(Request $request, $id)
    {
        $siswa = Siswa::find($id);

        if (!$siswa) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $validator = Validator::make($request->all(), $this->aturan((int) $id));

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        if ($request->hasFile('foto')) {
            $fotoBaru = $this->simpanFoto($request->file('foto'));
            $this->hapusFoto($siswa->foto_siswa);
            $siswa->foto_siswa = $fotoBaru;
        }

        $siswa->nisn       = $request->nisn;
        $siswa->nama_siswa = $request->nama;
        $siswa->tgll_siswa = $request->tanggal_lahir;
        $siswa->alamat     = $request->alamat;
        $siswa->nohp_ortu  = $request->nohp;
        $siswa->id_kelas   = $request->id_kelas;
        $siswa->save();

        return response()->json([
            'status'  => 'success',
            'message' => 'Data berhasil diupdate',
            'data'    => $siswa,
        ]);
    }

    public function destroy($id)
    {
        $siswa = Siswa::find($id);

        if (!$siswa) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        DB::transaction(function () use ($siswa) {
            // Bersihkan nilai milik siswa agar tidak menjadi data yatim
            Nilai::where('id_siswa', $siswa->id_siswa)->delete();
            $siswa->delete();
        });

        $this->hapusFoto($siswa->foto_siswa);

        return response()->json([
            'status'  => 'success',
            'message' => 'Data siswa berhasil dihapus',
        ]);
    }
}
