import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { getSiswa, rekapNilai } from "../api/api"

export default function OrangTua() {
  const [siswa, setSiswa] = useState(null)
  const [nilai, setNilai] = useState([])
  const [rataRata, setRataRata] = useState(0)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  // ================= PROTEKSI & FETCH SISWA =================
  useEffect(() => {
    const data = localStorage.getItem("siswa")

    if (!data) {
      // Jika tidak ada data sesi login, lempar kembali ke halaman login
      navigate("/login-orangtua", { replace: true })
      return
    }

    setSiswa(JSON.parse(data))
    setLoading(false)
  }, [navigate])
  
  // ================= FETCH NILAI =================
  useEffect(() => {
    if (!siswa) return

    const loadNilai = async () => {
      try {
        const res = await rekapNilai()

        if (Array.isArray(res)) {
          const filtered = res.filter(
            (n) => n.id_siswa === siswa.id_siswa
          )

          setNilai(filtered)

          const total = filtered.reduce(
            (sum, item) => sum + Number(item.nilai || 0),
            0
          )

          const rata =
            filtered.length > 0 ? total / filtered.length : 0

          setRataRata(rata.toFixed(2))
        }
      } catch (err) {
        console.error("Gagal ambil nilai:", err)
      }
    }

    loadNilai()
  }, [siswa])

  // ================= UTIL =================
  const getGradeColor = (nilai) => {
    if (nilai >= 85) return "text-emerald-600"
    if (nilai >= 70) return "text-blue-600"
    if (nilai >= 60) return "text-amber-500"
    return "text-red-600"
  }

  const getStatus = () => {
    return rataRata >= 75
      ? { text: "🟢 Baik", color: "text-emerald-600" }
      : { text: "🟡 Perlu peningkatan", color: "text-amber-500" }
  }

  // ================= UI =================
  return (
    <div className="min-h-screen bg-white text-slate-900 relative overflow-hidden px-6 py-16">

      {/* Cursor Glow */}

      {/* Background Glow */}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-3xl mt-12 md:text-4xl font-semibold">
          Dashboard Orang Tua
        </h1>
        <div className="w-16 h-1 bg-blue-600 mx-auto mt-3 rounded-full text-white" />
        <p className="text-slate-500 mt-3 text-sm">
          Pantau perkembangan dan hasil belajar anak Anda
        </p>
      </motion.div>

      <div className="max-w-5xl mx-auto">

        {/* LOADING */}
        {loading && (
          <div className="text-center text-slate-500 animate-pulse">
            🔄 Memuat data...
          </div>
        )}

        {/* DATA */}
        {!loading && siswa && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-white backdrop-blur-xl border border-slate-200 rounded-3xl p-6 shadow-lg"
          >

            {/* PROFILE */}
            <div className="flex flex-col md:flex-row items-center gap-6">
              <img
                src={siswa?.foto_url || "https://via.placeholder.com/150"}
                alt={siswa?.nama_siswa}
                onError={(e) =>
                  (e.target.src = "https://via.placeholder.com/150")
                }
                className="w-28 h-28 rounded-full object-cover border-4 border-blue-600 shadow-lg"
              />

              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold">
                  {siswa.nama_siswa}
                </h2>
                <p className="text-slate-500 text-sm">
                  NISN: {siswa.nisn}
                </p>

                <div className="mt-2 text-sm text-slate-600 space-y-1">
                  <p>Kelas: {siswa.kelas?.nama_kelas || siswa.id_kelas?.nama_kelas || "Tidak ada kelas"}</p>
                  <p>Alamat: {siswa.alamat}</p>
                  <p>No HP Ortu: {siswa.nohp_ortu}</p>
                </div>
              </div>
            </div>

            {/* SUMMARY */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">

              <div className="bg-blue-50 border border-cyan-500/30 rounded-xl p-4">
                <p className="text-slate-500 text-sm">
                  Rata-rata Nilai
                </p>
                <p className="text-3xl font-bold text-blue-600">
                  {rataRata}
                </p>
              </div>

              <div className="col-span-2 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <p className="text-slate-500 text-sm mb-2">
                  Status Akademik
                </p>
                <p className={`text-lg ${getStatus().color}`}>
                  {getStatus().text}
                </p>
              </div>
            </div>

            {/* NILAI */}
            <div className="mt-8">
              <h3 className="text-blue-600 text-sm uppercase mb-3">
                Nilai Semester
              </h3>

              {nilai.length > 0 ? (
                <div className="space-y-2">
                  {nilai.map((n) => (
                    <motion.div
                      key={`${n.id_siswa}-${n.mata_pelajaran}`}
                      whileHover={{ scale: 1.02 }}
                      className="flex justify-between items-center bg-white hover:bg-slate-100 transition px-4 py-3 rounded-xl border border-slate-200 shadow-sm"
                    >
                      <span className="text-slate-600">
                        {n.mata_pelajaran}
                      </span>

                      <span
                        className={`font-bold ${getGradeColor(n.nilai)}`}
                      >
                        {n.nilai}
                      </span>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-sm italic">
                  Belum ada nilai tersedia
                </p>
              )}
            </div>
          </motion.div>
        )}

        {/* EMPTY */}
        {!loading && !siswa && (
          <p className="text-center text-slate-500">
            Data tidak ditemukan / belum login
          </p>
        )}
      </div>
    </div>
  )
}