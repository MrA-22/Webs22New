<?php

namespace App\Http\Controllers;

use App\Models\Guru;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class GuruController extends Controller
{
    // ================= SUPABASE STORAGE (REST API) =================
    private function supabaseUrl(): string
    {
        $url = rtrim((string) config('services.supabase.url'), '/');

        if ($url === '' || !config('services.supabase.key')) {
            throw new \RuntimeException('Supabase Storage belum dikonfigurasi (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).');
        }

        return $url;
    }

    private function bucket(): string
    {
        return (string) config('services.supabase.bucket', 'uploads');
    }

    private function uploadToSupabase($file, string $filename): void
    {
        $url = $this->supabaseUrl();
        $key = config('services.supabase.key');
        $mime = $file->getMimeType();

        $response = Http::withHeaders([
            'apikey'        => $key,
            'Authorization' => 'Bearer ' . $key,
            'Content-Type'  => $mime,
            'x-upsert'      => 'true',
        ])->withBody(file_get_contents($file->getRealPath()), $mime)
          ->post("{$url}/storage/v1/object/{$this->bucket()}/Gambar_Guru/{$filename}");

        if (!$response->successful()) {
            Log::error('Supabase upload gagal: ' . $response->body());
            throw new \RuntimeException('Upload ke storage gagal (HTTP ' . $response->status() . ').');
        }
    }

    private function deleteFromSupabase(?string $filename): void
    {
        if (!$filename) {
            return;
        }

        try {
            $key = config('services.supabase.key');

            Http::withHeaders([
                'apikey'        => $key,
                'Authorization' => 'Bearer ' . $key,
            ])->delete("{$this->supabaseUrl()}/storage/v1/object/{$this->bucket()}/Gambar_Guru/{$filename}");
        } catch (\Throwable $e) {
            // Gagal hapus foto lama tidak boleh menggagalkan proses utama
            Log::warning('Hapus foto Supabase gagal: ' . $e->getMessage());
        }
    }

    private function fotoUrl(?string $filename): ?string
    {
        $base = rtrim((string) config('services.supabase.url'), '/');

        if (!$filename || $base === '') {
            return null;
        }

        return "{$base}/storage/v1/object/public/{$this->bucket()}/Gambar_Guru/{$filename}";
    }

    private function namaFoto($file): string
    {
        return time() . '_' . bin2hex(random_bytes(3)) . '.' . $file->extension();
    }

    private function aturan(?int $ignoreId = null): array
    {
        return [
            'nuptk'         => ['required', 'max:30', Rule::unique('guru', 'nuptk')->ignore($ignoreId, 'id_guru')],
            'nama'          => 'required|string|max:80',
            'tanggal_lahir' => 'required|date',
            'mengajar'      => 'required|string|max:110',
            'alamat'        => 'required|string',
            'nohp'          => 'required|max:20',
            'foto'          => 'nullable|image|mimes:jpg,jpeg,png,webp|max:10240',
        ];
    }

    // ================= GET ALL =================
    public function index()
    {
        $data = Guru::all();

        foreach ($data as $d) {
            $d->foto_url = $this->fotoUrl($d->foto_guru);
        }

        return response()->json($data);
    }

    // ================= GET BY ID =================
    public function show($id)
    {
        $guru = Guru::find($id);

        if (!$guru) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $guru->foto_url = $this->fotoUrl($guru->foto_guru);

        return response()->json($guru);
    }

    // ================= STORE =================
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), $this->aturan());

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        // Kolom foto_guru di database NOT NULL -> pakai string kosong jika tidak ada foto
        $fotoName = '';

        if ($request->hasFile('foto')) {
            try {
                $fotoName = $this->namaFoto($request->file('foto'));
                $this->uploadToSupabase($request->file('foto'), $fotoName);
            } catch (\Throwable $e) {
                return response()->json(['status' => 'error', 'message' => 'Gagal upload foto: ' . $e->getMessage()], 500);
            }
        }

        $guru = Guru::create([
            'nuptk'       => $request->nuptk,
            'nama_guru'   => $request->nama,
            'tgll_guru'   => $request->tanggal_lahir,
            'mengajar'    => $request->mengajar,
            'alamat_guru' => $request->alamat,
            'nohp_guru'   => $request->nohp,
            'foto_guru'   => $fotoName,
            'jabatan'     => 'Guru',
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Data berhasil ditambahkan',
            'data'    => $guru,
        ]);
    }

    // ================= UPDATE =================
    public function update(Request $request, $id)
    {
        $guru = Guru::find($id);

        if (!$guru) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        $validator = Validator::make($request->all(), $this->aturan((int) $id));

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        try {
            if ($request->hasFile('foto')) {
                $fotoBaru = $this->namaFoto($request->file('foto'));
                $this->uploadToSupabase($request->file('foto'), $fotoBaru);

                // Foto lama dihapus setelah foto baru berhasil diunggah
                $this->deleteFromSupabase($guru->foto_guru);
                $guru->foto_guru = $fotoBaru;
            }

            $guru->nuptk       = $request->nuptk;
            $guru->nama_guru   = $request->nama;
            $guru->tgll_guru   = $request->tanggal_lahir;
            $guru->mengajar    = $request->mengajar;
            $guru->alamat_guru = $request->alamat;
            $guru->nohp_guru   = $request->nohp;
            $guru->save();

            return response()->json([
                'status'  => 'success',
                'message' => 'Data berhasil diupdate',
                'data'    => $guru,
            ]);
        } catch (\Throwable $e) {
            Log::error('Update guru gagal: ' . $e->getMessage());

            return response()->json(['status' => 'error', 'message' => 'Terjadi kesalahan saat menyimpan data'], 500);
        }
    }

    // ================= DELETE =================
    public function destroy($id)
    {
        $guru = Guru::find($id);

        if (!$guru) {
            return response()->json(['status' => 'error', 'message' => 'Data tidak ditemukan'], 404);
        }

        try {
            $guru->jadwal()->delete();
            $this->deleteFromSupabase($guru->foto_guru);
            $guru->delete();

            return response()->json(['status' => 'success', 'message' => 'Data guru berhasil dihapus']);
        } catch (\Throwable $e) {
            Log::error('Hapus guru gagal: ' . $e->getMessage());

            return response()->json(['status' => 'error', 'message' => 'Gagal menghapus data'], 500);
        }
    }
}
