import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSiswa, deleteSiswa, getKelas, addKelas } from "../api/api";
import AdminLayout from "../components/layout/AdminLayout";

export default function PanelSiswa() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);

  // ======= MODAL =======
  const [showModal, setShowModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedSiswa, setSelectedSiswa] = useState(null);
  const [modalMessage, setModalMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [showModalKelas, setShowModalKelas] = useState(false);
  const [setKelasList] = useState([]);
  const [formTambahKelas, setFormTambahKelas] = useState({
    nama_kelas: ""
  });
  // CURSOR

  // LOAD DATA SISWA
  const loadData = async () => {
    try {
      const res = await getSiswa(); // <- pakai api.js
      const fixData = Array.isArray(res)
        ? res.map((d) => ({
          id: d.id_siswa,
          nisn: d.nisn,
          nama: d.nama_siswa,
          tanggal_lahir: d.tgll_siswa,
          kelas: d.kelas?.nama_kelas || "-",
          alamat: d.alamat,
          nohp: d.nohp_ortu,
          foto: d.foto_url || null,
        }))
        : [];
      setData(fixData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    loadKelas();
  }, []);

  // LOAD DATA KELAS
  const loadKelas = async () => {
    try {
      const res = await getKelas(); // <- pakai api.js
      setKelasList(res || []);
    } catch (err) {
      console.error(err);
    }
  };

  // ======= SHOW MODAL DELETE =======
  const openDeleteModal = (siswa) => {
    setSelectedSiswa(siswa);
    setModalMessage("");
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedSiswa(null);
    setModalMessage("");
    setShowModal(false);
    setIsDeleting(false);
  };

  // ======= HANDLE DELETE SISWA =======
  const confirmDelete = async () => {
    if (!selectedSiswa) return;
    setIsDeleting(true);

    try {
      await deleteSiswa(selectedSiswa.id); // <- pakai api.js
      setData((prev) => prev.filter((s) => s.id !== selectedSiswa.id));
      setModalMessage("Data berhasil dihapus ✅");
    } catch (err) {
      setModalMessage("Gagal hapus siswa: " + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // ======= TAMBAH KELAS =======
  const submitTambahKelas = async () => {
    if (!formTambahKelas.nama_kelas) {
      setModalMessage("Nama kelas wajib diisi!");
      setShowModal(true);
      return;
    }

    try {
      await addKelas({ nama_kelas: formTambahKelas.nama_kelas }); // <- pakai api.js
      setModalMessage("Kelas berhasil ditambahkan!");
      setShowModal(true);
      setShowModalKelas(false);
      setFormTambahKelas({ nama_kelas: "" });
      loadKelas(); // refresh list kelas
    } catch (err) {
      console.error(err);
      setModalMessage("Gagal koneksi ke server!");
      setShowModal(true);
    }
  };
  return (
    <AdminLayout>
      <div className="min-h-screen flex bg-white text-slate-900">
        <div className="flex-1 px-6 py-16 relative overflow-hidden">
          
          {/* HEADER */}
          <div className="mb-4">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Data Siswa
            </h1>
          </div>

          {/* 🔥 BUTTON DI BAWAH, TAPI MENYAMPING */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">

            {/* 🔵 Tambah Kelas */}
            <button
              onClick={() => setShowModalKelas(true)}
              className="group relative w-full md:w-auto flex items-center justify-center gap-3 px-6 py-3 rounded-xl 
            bg-gradient-to-r from-blue-600 to-indigo-600 
            font-semibold overflow-hidden transition-all duration-300 
            hover:scale-105 active:scale-95 text-white"
            >
              <span className="text-xl transition-transform duration-300 group-hover:rotate-12">🏫</span>
              <span className="relative z-10">Tambah Kelas</span>
            </button>

            {/* 🟢 Tambah Siswa */}
            <button
              onClick={() => navigate("/addsiswa")}
              className="group relative w-full md:w-auto flex items-center justify-center gap-3 px-6 py-3 rounded-xl 
            bg-gradient-to-r from-emerald-500 to-emerald-500 
            font-semibold overflow-hidden transition-all duration-300 
            hover:scale-105 active:scale-95 text-white"
            >
              <span className="text-xl transition-transform duration-300 group-hover:scale-125">👤</span>
              <span className="relative z-10">Tambah Siswa</span>
            </button>

          </div>
          {/* TABLE */}
          <div className="relative group bg-slate-50 backdrop-blur-lg rounded-2xl border border-slate-300 overflow-x-auto shadow-lg">
            {/* HEADER TABLE */}
            <div className="grid grid-cols-8 p-4 text-sm text-slate-500 border-b border-slate-200 min-w-[800px] font-medium">
              <p>Foto</p>
              <p>NISN</p>
              <p>Nama</p>
              <p>Tgl Lahir</p>
              <p>Kelas</p>
              <p>Alamat</p>
              <p>No HP Ortu</p>
              <p>Action</p>
            </div>

            {/* DATA */}
            {data.length === 0 ? (
              <p className="p-6 text-center text-slate-500">Belum ada data</p>
            ) : (
              data.map((d, i) => (
                <div
                  key={i}
                  className="grid grid-cols-8 items-center p-4 border-b border-slate-200 min-w-[800px]
                       hover:bg-slate-50 hover:shadow-lg hover:shadow-blue-600/20 transition-all duration-300 rounded-xl"
                >
                  <img
                    src={d.foto || "https://via.placeholder.com/100"}
                    onError={(e) => (e.target.src = "https://via.placeholder.com/100")}
                    className="w-12 h-12 object-cover rounded-lg shadow-md"
                  />

                  <p>{d.nisn}</p>
                  <p>{d.nama}</p>
                  <p>
                    {d.tanggal_lahir
                      ? new Date(d.tanggal_lahir).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })
                      : "-"}
                  </p>
                  <p>{d.kelas}</p>
                  <p>{d.alamat}</p>
                  <p>{d.nohp}</p>

                  <div className="flex flex-col md:flex-row gap-2">
                    <button
                      onClick={() => navigate(`/ubahsiswa/${d.id}`)}
                      className="bg-yellow-400 text-slate-900 px-3 py-1.5 rounded-lg text-xs w-full md:w-auto
                           hover:scale-105 hover:shadow-lg hover:shadow-yellow-300/50 transition-all duration-300"
                    >
                      Ubah
                    </button>

                    <button
                      onClick={() => openDeleteModal(d)}
                      className="bg-red-600 px-3 py-1.5 rounded-lg text-xs w-full md:w-auto
                           hover:scale-105 hover:shadow-lg hover:shadow-red-400/50 transition-all duration-300 text-white"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          {/* Modal Tambah Kelas */}
          {showModalKelas && (
            <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 z-50">
              <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-lg w-96">
                <h2 className="text-xl font-bold mb-4">Tambah Kelas</h2>

                <label className="block mb-2 text-slate-600">Nama Kelas</label>
                <input
                  type="text"
                  name="nama_kelas"
                  value={formTambahKelas.nama_kelas}
                  onChange={(e) =>
                    setFormTambahKelas({
                      ...formTambahKelas,
                      nama_kelas: e.target.value
                    })
                  }
                  className="w-full p-2 rounded bg-white border border-slate-300 mb-4"
                />

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setShowModalKelas(false)}
                    className="px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 transition"
                  >
                    Batal
                  </button>

                  <button
                    onClick={submitTambahKelas}
                    className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 transition text-white"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* MODAL DELETE */}
          {showModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 z-50">
              <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-lg w-80 text-center space-y-4">
                <p className="text-slate-900 font-medium">
                  {modalMessage ? "Hasil:" : "Yakin ingin menghapus siswa ini?"}
                </p>

                {modalMessage && <p className="text-slate-600 text-sm">{modalMessage}</p>}

                {!modalMessage ? (
                  <div className="flex justify-center gap-4">
                    <button
                      onClick={confirmDelete}
                      disabled={isDeleting}
                      className="bg-red-600 px-4 py-2 rounded-lg text-white font-semibold hover:scale-105 transition disabled:opacity-50"
                    >
                      {isDeleting ? "Menghapus..." : "Hapus"}
                    </button>
                    <button
                      onClick={closeModal}
                      className="bg-slate-100 px-4 py-2 rounded-lg text-slate-900 font-semibold hover:scale-105 transition"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={closeModal}
                    className="bg-blue-600 px-4 py-2 rounded-lg text-white font-semibold hover:scale-105 transition"
                  >
                    Tutup
                  </button>
                )}
              </div>
            </div>
          )}
          {showMessageModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 z-50">
              <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-lg w-80 text-center space-y-4">
                <p className="text-slate-900 font-medium">Informasi</p>
                <p className="text-slate-600 text-sm">{modalMessage}</p>

                <button
                  onClick={() => setShowMessageModal(false)}
                  className="bg-blue-600 px-4 py-2 rounded-lg text-white font-semibold hover:scale-105 transition"
                >
                  OK
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}