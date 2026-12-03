<?php

use App\Http\Controllers\ArtikelController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GuruController;
use App\Http\Controllers\IdentitasController;
use App\Http\Controllers\JadwalController;
use App\Http\Controllers\JadwalHariIniController;
use App\Http\Controllers\KelasController;
use App\Http\Controllers\LatarController;
use App\Http\Controllers\MapelController;
use App\Http\Controllers\NilaiController;
use App\Http\Controllers\SiswaController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Login (dibatasi 10 percobaan per menit per IP)
|--------------------------------------------------------------------------
*/
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

/*
|--------------------------------------------------------------------------
| Data publik (hanya baca) - dipakai halaman publik & portal orang tua
|--------------------------------------------------------------------------
*/
Route::get('/dashboard', [DashboardController::class, 'index']);
Route::get('/guru', [GuruController::class, 'index']);
Route::get('/guru/{id}', [GuruController::class, 'show']);
Route::get('/siswa', [SiswaController::class, 'index']);
Route::get('/siswa/{id}', [SiswaController::class, 'show']);
Route::get('/mapel', [MapelController::class, 'index']);
Route::get('/kelas', [KelasController::class, 'index']);
Route::get('/nilai', [NilaiController::class, 'index']);
Route::get('/rekap-kelas', [NilaiController::class, 'rekapPerKelas']);
Route::get('/rekap-nilai', [NilaiController::class, 'rekapPerSiswa']);
Route::get('/jadwal', [JadwalController::class, 'index']);
Route::get('/jadwal-hari-ini', [JadwalHariIniController::class, 'jadwalHariIni']);
Route::get('/identitas', [IdentitasController::class, 'index']);
Route::get('/latar', [LatarController::class, 'index']);
Route::get('/artikel', [ArtikelController::class, 'index']);
Route::get('/artikel/{id}', [ArtikelController::class, 'show']);

/*
|--------------------------------------------------------------------------
| Admin atau guru: kelola nilai
|--------------------------------------------------------------------------
*/
Route::middleware('auth.token:admin,guru')->group(function () {
    Route::post('/nilai', [NilaiController::class, 'store']);
    Route::put('/nilai/{id}', [NilaiController::class, 'update']);
    Route::delete('/nilai/{id}', [NilaiController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| Khusus admin: semua perubahan data lainnya
|--------------------------------------------------------------------------
*/
Route::middleware('auth.token:admin')->group(function () {
    // GURU
    Route::post('/guru', [GuruController::class, 'store']);
    Route::post('/guru/{id}', [GuruController::class, 'update']);
    Route::delete('/guru/{id}', [GuruController::class, 'destroy']);

    // SISWA
    Route::post('/siswa', [SiswaController::class, 'store']);
    Route::post('/siswa/{id}', [SiswaController::class, 'update']);
    Route::delete('/siswa/{id}', [SiswaController::class, 'destroy']);

    // MAPEL & KELAS
    Route::post('/mapel', [MapelController::class, 'store']);
    Route::post('/kelas', [KelasController::class, 'store']);
    Route::put('/kelas/{id}', [KelasController::class, 'update']);

    // JADWAL (rute statis 'reset' sebelum rute berparameter)
    Route::post('/jadwal/reset', [JadwalController::class, 'reset']);
    Route::post('/jadwal', [JadwalController::class, 'store']);
    Route::delete('/jadwal/{id}', [JadwalController::class, 'destroy']);

    // IDENTITAS & LATAR
    Route::post('/identitas/update', [IdentitasController::class, 'update']);
    Route::post('/latar/update', [LatarController::class, 'update']);

    // ARTIKEL
    Route::post('/artikel', [ArtikelController::class, 'store']);
    Route::post('/artikel/{id}', [ArtikelController::class, 'update']);
    Route::delete('/artikel/{id}', [ArtikelController::class, 'destroy']);
});
