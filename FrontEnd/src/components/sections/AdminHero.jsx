import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from "recharts";
import { jadwalHariIni as fetchJadwalHariIni, getIdentitas, getDashboard } from "../../api/api";
import AdminLayout from "../layout/AdminLayout";

export default function AdminHero() {
    const [identitas, setIdentitas] = useState(null);
    const [jadwalHariIniData, setJadwalHariIniData] = useState([]);

    useEffect(() => {
        const loadJadwal = async () => {
            try {
                const res = await fetchJadwalHariIni();
                setJadwalHariIniData(res.data || []);
            } catch (err) {
                console.error(err);
            }
        };

        loadJadwal();
    }, []);

    const getHariSekarang = () => {
        const hariMap = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
        const today = new Date().getDay();
        return hariMap[today];
    };

    const jadwalHariIniSorted = Array.isArray(jadwalHariIniData)
        ? [...jadwalHariIniData].sort((a, b) =>
            (a.jam_mulai || "").localeCompare(b.jam_mulai || "")
        )
        : [];

    useEffect(() => {
        const loadIdentitas = async () => {
            try {
                const res = await getIdentitas()  // pakai fungsi dari api.js
                setIdentitas(res)
            } catch (err) {
                console.error(err)
            }
        }
        loadIdentitas()
    }, [])
    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const res = await getDashboard()  // buat fungsi baru di api.js
                if (!res?.data) return
                setStats({
                    siswa: Number(res.data.total_siswa) || 0,
                    guru: Number(res.data.total_guru) || 0,
                    kelas: Number(res.data.total_kelas) || 0,
                    mapel: Number(res.data.total_mapel) || 0,
                })
            } catch (err) {
                console.error(err)
            }
        }
        loadDashboard()
    }, [])
    const [stats, setStats] = useState({
        siswa: 0,
        guru: 0,
        kelas: 0,
        mapel: 0,
    })

    // FETCH
    useEffect(() => {
        let isMounted = true

        const loadDashboard = async () => {
            try {
                const res = await fetch("http://localhost:8000/api/dashboard")
                const json = await res.json()

                if (!json?.data) return

                if (isMounted) {
                    setStats({
                        siswa: Number(json.data.total_siswa) || 0,
                        guru: Number(json.data.total_guru) || 0,
                        kelas: Number(json.data.total_kelas) || 0,
                        mapel: Number(json.data.total_mapel) || 0,
                    })
                }
            } catch (err) {
                console.error(err)
            }
        }

        loadDashboard()

        return () => {
            isMounted = false
        }
    }, [])

    const chartData = [
        { name: "Siswa", total: stats.siswa },
        { name: "Guru", total: stats.guru },
        { name: "Kelas", total: stats.kelas },
        { name: "Mapel", total: stats.mapel },
    ];
    return (
        <AdminLayout>
            <div className="min-h-screen flex bg-white text-slate-900">

                {/* GLOW BACKGROUND */}

                {/* SIDEBAR */}

                {/* CONTENT */}
                <div className="flex-1 px-6 py-6 relative z-10">

                    {/* HEADER */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-10 mt-12"
                    >
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Hallo Admin!
                        </h1>
                        <p className="text-slate-500 mt-1">
                            Ringkasan data sekolah dan jadwal hari ini
                        </p>
                    </motion.div>

                    {/* STATS */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-10">
                        <StatCard title="Siswa" value={stats.siswa} color="from-blue-600 to-indigo-600 text-white" />
                        <StatCard title="Guru" value={stats.guru} color="from-indigo-600 to-violet-600 text-white" />
                        <StatCard title="Kelas" value={stats.kelas} color="from-blue-600 to-indigo-600 text-white" />
                        <StatCard title="Mapel" value={stats.mapel} color="from-rose-500 to-red-500 text-white" />
                    </div>

                    {/* GRID */}
                    <div className="grid md:grid-cols-3 gap-6">

                        {/* OVERVIEW */}
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            whileHover={{ scale: 1.02 }}
                            className="md:col-span-2 bg-white backdrop-blur-xl p-6 rounded-3xl border border-slate-200 shadow-lg"
                        >
                            <h2 className="text-blue-600 mb-4 font-semibold">
                                Dashboard Overview
                            </h2>

                            {/* CHART */}
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="name" stroke="#64748b" />
                                        <YAxis stroke="#64748b" />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="total" stroke="#2563eb" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>

                            {/* INSIGHT */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 text-sm">
                                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                                    <p className="text-slate-500">Total Siswa</p>
                                    <p className="text-blue-600 font-bold">{stats.siswa}</p>
                                </div>

                                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                                    <p className="text-slate-500">Total Guru</p>
                                    <p className="text-indigo-600 font-bold">{stats.guru}</p>
                                </div>

                                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                                    <p className="text-slate-500">Total Kelas</p>
                                    <p className="text-blue-400 font-bold">{stats.kelas}</p>
                                </div>

                                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                                    <p className="text-slate-500">Total Mapel</p>
                                    <p className="text-rose-500 font-bold">{stats.mapel}</p>
                                </div>
                            </div>
                        </motion.div>

                        {/* INFO */}
                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            whileHover={{ scale: 1.02 }}
                            className="bg-white backdrop-blur-xl p-10 rounded-3xl border border-slate-200 shadow-lg"
                        >
                            <h2 className="mb-11 text-indigo-600 mb-4 font-semibold">
                                Info Sekolah
                            </h2>

                            <div className="space-y-8 text-sm text-slate-600">

                                <InfoItem
                                    label="Nama Sekolah"
                                    value={identitas?.nama_sekolah || "-"}
                                />

                                <InfoItem
                                    label="Kepala Sekolah"
                                    value={identitas?.namakp_sekolah || "-"}
                                />

                                <InfoItem
                                    label="Tahun Ajaran"
                                    value={identitas?.tahun_ajaran || "-"}
                                />

                                <InfoItem
                                    label="Semester"
                                    value={identitas?.semester || "-"}
                                />

                                <InfoItem
                                    label="Status Sistem"
                                    value={identitas?.status || "Aktif"}
                                />
                            </div>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-10 bg-white backdrop-blur-xl p-6 rounded-3xl border border-slate-200 shadow-lg"
                    >
                        <h2 className="text-blue-600 mb-5 font-semibold">
                            Jadwal Hari Ini ({getHariSekarang()})
                        </h2>

                        <div className="mt-10 bg-white backdrop-blur-xl p-6 rounded-2xl border border-slate-200 shadow-lg">

                            <h2 className="text-xl font-bold text-slate-900 mb-4">
                                Kelas 1A
                            </h2>

                            <div className="overflow-hidden rounded-xl border border-slate-300">
                                <table className="w-full text-sm text-slate-900">

                                    {/* HEADER */}
                                    <thead>
                                        <tr className="bg-gradient-to-r from-blue-600 to-blue-500 text-white text-center">
                                            <th className="p-3 border border-slate-300">Jam</th>
                                            <th className="p-3 border border-slate-300">Senin</th>
                                        </tr>
                                    </thead>

                                    {/* BODY */}
                                    <tbody>
                                        {jadwalHariIniSorted.length === 0 ? (
                                            <tr>
                                                <td colSpan="2" className="p-4 text-center text-slate-500">
                                                    Tidak ada jadwal hari ini
                                                </td>
                                            </tr>
                                        ) : (
                                            jadwalHariIniSorted.map((j, index) => (
                                                <tr
                                                    key={index}
                                                    className="text-center border-t border-slate-200 hover:bg-slate-50 transition"
                                                >
                                                    {/* JAM */}
                                                    <td className="p-3 border border-slate-200">
                                                        {j.jam_mulai.slice(0, 5)} - {j.jam_selesai.slice(0, 5)}
                                                    </td>

                                                    {/* MAPEL */}
                                                    <td className="p-3 border border-slate-200">
                                                        {j.mapel?.nama_mapel || "-"}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>

                </div>
            </div>
        </AdminLayout>
    )
}

/* COMPONENT */

function StatCard({ title, value, color }) {
    return (
        <motion.div
            whileHover={{ scale: 1.08 }}
            className={`relative overflow-hidden bg-gradient-to-r ${color} p-5 rounded-2xl shadow-lg`}
        >

            <p className="text-sm text-slate-600">{title}</p>
            <h1 className="text-3xl font-bold">{value}</h1>
        </motion.div>
    )
}

function InfoItem({ label, value }) {
    return (
        <div className="flex justify-between border-b border-slate-200 pb-2">
            <span>{label}</span>
            <span className="text-blue-600 font-semibold">{value}</span>
        </div>
    )
}
