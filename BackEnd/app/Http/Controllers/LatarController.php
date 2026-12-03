<?php

namespace App\Http\Controllers;

use App\Models\Latar;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class LatarController extends Controller
{
    private const DIR = 'uploads/latar';

    // GET semua latar
    public function index()
    {
        $latar = Latar::all()->filter(fn ($item) => !empty($item->gambar))->values();

        $latar->transform(function ($item) {
            $item->url = url(self::DIR . '/' . $item->gambar);

            return $item;
        });

        return response()->json($latar);
    }

    // UPDATE / UPLOAD latar baru
    public function update(Request $request)
    {
        // Validasi tipe file: sebelumnya ekstensi diambil dari nama file kiriman klien,
        // sehingga file .php bisa diunggah ke folder publik.
        $request->validate([
            'latar' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $file = $request->file('latar');
        $name = time() . '_' . bin2hex(random_bytes(3)) . '.' . $file->extension();
        $file->move(public_path(self::DIR), $name);

        $latar = Latar::first();

        if ($latar) {
            $lama = public_path(self::DIR . '/' . $latar->gambar);

            if ($latar->gambar && File::exists($lama)) {
                File::delete($lama);
            }

            $latar->update(['gambar' => $name]);
        } else {
            Latar::create(['gambar' => $name]);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Latar berhasil diupdate',
        ]);
    }
}
