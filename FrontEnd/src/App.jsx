import { Routes, Route, Navigate, useLocation } from "react-router-dom"
import Navbar from "./components/layout/Navbar"
import Footer from "./components/layout/Footer"

import Home from "./pages/Home"
import AdminHome from "./pages/AdminHome"
import ArtikelHome from "./pages/ArtikelHome"
import GaleryHome from "./pages/GaleryHome"
import ContactHome from "./pages/ContactHome"
import GuruHome from "./pages/GuruHome"
import LatarSekolah from "./admin/LatarSekolah"
import TambahGuru from "./admin/TambahGuru"
import TambahSiswa from "./admin/TambahSiswa"
import TambahNilai from "./admin/TambahNilai"
import TambahSNilai from "./admin/TambahSNilai"
import TambahArtikel from "./admin/TambahArtikel"
import UbahGuru from "./admin/UbahGuru"
import JadwalPanel from "./admin/JadwalPanel"
import UbahSiswa from "./admin/UbahSiswa"
import PanelGuru from "./admin/PanelGuru"
import PanelNilai from "./admin/PanelNilai"
import PanelSNilai from "./admin/PanelSNilai"
import PanelSiswa from "./admin/PanelSiswa"
import PanelArtikel from "./admin/PanelArtikel"
import LoginOrangTua from "./pages/LoginOrangTua"
import OrangTua from "./pages/OrangTua"
import LoginAdmin from "./pages/LoginAdmin"
import DetailArtikel from "./pages/DetailArtikel"
import UbahArtikel from "./admin/UbahArtikel"

// Penjaga halaman admin/guru. Keamanan sebenarnya tetap di server (token wajib untuk semua aksi ubah data).
function RequireRole({ roles, children }) {
  const role = localStorage.getItem("role")
  const token = localStorage.getItem("token")

  if (!token || !roles.includes(role)) {
    return <Navigate to="/loginadmin" replace />
  }

  return children
}

const admin = (el) => <RequireRole roles={["admin"]}>{el}</RequireRole>
const staff = (el) => <RequireRole roles={["admin", "guru"]}>{el}</RequireRole>

function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 pt-24">
      <p className="text-6xl font-extrabold text-blue-600">404</p>
      <h1 className="mt-3 text-xl font-semibold text-slate-900">Halaman tidak ditemukan</h1>
      <p className="mt-1 text-slate-500">Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
      <a href="/" className="mt-6 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition">
        Kembali ke Beranda
      </a>
    </div>
  )
}

export default function App() {
  const location = useLocation()

  // halaman admin atau lainnya yang TIDAK pakai navbar
  const hideNavbarRoutes = [
    "/adminhome",
    "/guru",
    "/latarsekolah",
    "/gurupanel",
    "/addguru",
    "/addsiswa",
    "/addsnilai",
    "/ubahguru",
    "/siswapanel",
    "/ubahsiswa",
    "/jadwalpanel",
    "/nilaipanel",
    "/nilaispanel",
    "/artikelpanel",
    "/addnilai",
    "/addartikel",
    "/ubahartikel",
  ]

  const hideNavbar = hideNavbarRoutes.some(route =>
    location.pathname.startsWith(route)
  )

  return (
    <div className="bg-white text-slate-900 min-h-screen">

      {/* Navbar hanya tampil kalau bukan halaman admin */}
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/adminhome" element={admin(<AdminHome />)} />
        <Route path="/artikel" element={<ArtikelHome />} />
        <Route path="/galery" element={<GaleryHome />} />
        <Route path="/contact" element={<ContactHome />} />
        <Route path="/guru" element={staff(<GuruHome />)} />
        <Route path="/latarsekolah" element={admin(<LatarSekolah />)} />
        <Route path="/addguru" element={admin(<TambahGuru />)} />
        <Route path="/addsiswa" element={admin(<TambahSiswa />)} />
        <Route path="/addnilai" element={staff(<TambahNilai />)} />
        <Route path="/addsnilai" element={staff(<TambahSNilai />)} />
        <Route path="/addartikel" element={admin(<TambahArtikel />)} />
        <Route path="/ubahguru/:id" element={admin(<UbahGuru />)} />
        <Route path="/ubahsiswa/:id" element={admin(<UbahSiswa />)} />
        <Route path="/gurupanel" element={admin(<PanelGuru />)} />
        <Route path="/siswapanel" element={admin(<PanelSiswa />)} />
        <Route path="/nilaipanel" element={staff(<PanelNilai />)} />
        <Route path="/nilaispanel" element={staff(<PanelSNilai />)} />
        <Route path="/artikelpanel" element={admin(<PanelArtikel />)} />
        <Route path="/jadwalpanel" element={admin(<JadwalPanel />)} />
        <Route path="/loginorangtua" element={<LoginOrangTua />} />
        <Route path="/orangtua" element={<OrangTua />} />
        <Route path="/loginadmin" element={<LoginAdmin />} />
        <Route path="/artikel/:id" element={<DetailArtikel />} />
        <Route path="/ubahartikel/:id" element={admin(<UbahArtikel />)} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Footer juga bisa disembunyikan kalau mau */}
      {!hideNavbar && <Footer />}
    </div>
  )
}