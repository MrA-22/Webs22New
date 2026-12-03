<?php

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\Guru;
use App\Models\Siswa;
use App\Support\ApiToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $username = trim((string) $request->input('username'));
        $password = (string) $request->input('password');

        if ($username === '') {
            return $this->gagal('Username kosong', 422);
        }

        // ================= ADMIN =================
        $admin = Admin::where('username', $username)->first();

        if ($admin && $this->passwordCocok($admin, $password)) {
            return response()->json([
                'status' => 'success',
                'role'   => 'admin',
                'token'  => ApiToken::issue('admin', $admin->id),
                'data'   => $admin->makeHidden('password'),
            ]);
        }

        // ================= GURU (nama + NUPTK) =================
        if ($password !== '') {
            $guru = Guru::where('nama_guru', $username)->where('nuptk', $password)->first();

            if ($guru) {
                $guru->foto_url = $this->fotoGuruUrl($guru->foto_guru);

                return response()->json([
                    'status' => 'success',
                    'role'   => 'guru',
                    'token'  => ApiToken::issue('guru', $guru->id_guru),
                    'data'   => $guru,
                ]);
            }
        }

        // ================= ORANG TUA / SISWA (NISN) =================
        $siswa = Siswa::with('kelas')->where('nisn', $username)->first();

        if ($siswa) {
            $siswa->foto_url = $siswa->foto_siswa
                ? url('/uploads/Gambar_Siswa/' . $siswa->foto_siswa)
                : null;

            return response()->json([
                'status' => 'success',
                'role'   => 'siswa',
                'data'   => $siswa,
            ]);
        }

        return $this->gagal('Username atau password salah', 401);
    }

    /**
     * Mendukung password ber-hash (bcrypt) dan password lama berupa teks biasa.
     * Password teks biasa otomatis di-hash saat login berhasil.
     */
    private function passwordCocok(Admin $admin, string $input): bool
    {
        $tersimpan = (string) $admin->password;

        if (str_starts_with($tersimpan, '$2y$')) {
            return Hash::check($input, $tersimpan);
        }

        if (!hash_equals($tersimpan, $input)) {
            return false;
        }

        $admin->password = Hash::make($input);
        $admin->save();

        return true;
    }

    private function fotoGuruUrl(?string $file): ?string
    {
        $base = config('services.supabase.url');
        $bucket = config('services.supabase.bucket', 'uploads');

        return ($file && $base)
            ? "{$base}/storage/v1/object/public/{$bucket}/Gambar_Guru/{$file}"
            : null;
    }

    private function gagal(string $pesan, int $kode)
    {
        return response()->json(['status' => 'error', 'message' => $pesan], $kode);
    }
}
