import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getGuru, deleteGuru } from "../api/api";
import AdminLayout from "../components/layout/AdminLayout";

export default function PanelGuru() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);

  // ======= MODAL =======
  const [showModal, setShowModal] = useState(false);
  const [selectedGuru, setSelectedGuru] = useState(null);
  const [modalMessage, setModalMessage] = useState(""); // pesan di modal
  const [isDeleting, setIsDeleting] = useState(false); // loading delete

  // CURSOR

  // LOAD DATA
  const loadData = async () => {
    try {
      const json = await getGuru(); // <- pakai api.js
      const fixData = Array.isArray(json)
        ? json.map((d) => ({
          id: d.id_guru,
          nisn: d.nuptk,
          nama: d.nama_guru,
          tanggal_lahir: d.tgll_guru,
          mengajar: d.mengajar,
          alamat: d.alamat_guru,
          nohp: d.nohp_guru,
          foto: d.foto_url,
        }))
        : [];
      setData(fixData);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ======= MODAL DELETE =======
  const openDeleteModal = (guru) => {
    setSelectedGuru(guru);
    setModalMessage("");
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedGuru(null);
    setModalMessage("");
    setShowModal(false);
    setIsDeleting(false);
  };

  const confirmDelete = async () => {
    if (!selectedGuru) return;
    setIsDeleting(true);

    try {
      const res = await deleteGuru(selectedGuru.id); // <- pakai api.js

      if (res.status === "success") {
        setData((prev) => prev.filter((g) => g.id !== selectedGuru.id));
        setModalMessage("Data berhasil dihapus ✅");
      } else {
        setModalMessage("Gagal hapus guru");
      }
    } catch (err) {
      setModalMessage("Error: " + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminLayout>
    <div className="min-h-screen flex bg-white text-slate-900">
      <div className="flex-1 px-6 py-16 relative overflow-hidden">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Data Guru
          </h1>

          <button
            onClick={() => navigate("/addguru")}
            className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl 
            bg-gradient-to-r from-blue-600 to-indigo-600 
            hover:scale-105 hover:shadow-lg hover:shadow-blue-600/30 
            transition-all duration-300 font-semibold text-white"
          >
            <span className="text-lg">＋</span>
            Tambah Guru
          </button>
        </div>

        {/* TABLE */}
        <div className="relative group bg-slate-50 backdrop-blur-lg rounded-2xl border border-slate-300 overflow-x-auto shadow-lg">
          {/* HEADER TABLE */}
          <div className="grid grid-cols-8 p-4 text-sm text-slate-500 border-b border-slate-200 min-w-[800px] font-medium">
            <p>Foto</p>
            <p>NUPTK</p>
            <p>Nama</p>
            <p>Tgl Lahir</p>
            <p>Mengajar</p>
            <p>Alamat</p>
            <p>No HP</p>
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
                  src={d.foto}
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
                <p>{d.mengajar}</p>
                <p>{d.alamat}</p>
                <p>{d.nohp}</p>

                <div className="flex flex-col md:flex-row gap-2">
                  <button
                    onClick={() => navigate(`/ubahguru/${d.id}`)}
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

        {/* MODAL DELETE */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 z-50">
            <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-lg w-80 text-center space-y-4">
              <p className="text-slate-900 font-medium">
                {modalMessage ? "Hasil:" : "Yakin ingin menghapus guru ini?"}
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
      </div>
    </div>
    </AdminLayout>
  );
}