import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getArtikel, deleteArtikel } from "../api/api"; // pastikan api.js ada getArtikel & deleteArtikel
import AdminLayout from "../components/layout/AdminLayout";

export default function PanelArtikel() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);

  // ======= MODAL =======
  const [showModal, setShowModal] = useState(false);
  const [selectedArtikel, setSelectedArtikel] = useState(null);
  const [modalMessage, setModalMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  // CURSOR

  // LOAD DATA ARTIKEL
  const loadData = async () => {
    try {
      const res = await getArtikel();
      const fixData = Array.isArray(res)
        ? res.map((d) => ({
          id: d.id_artikel,
          judul: d.judul,
          penulis: d.penulis,
          tanggal_upload: d.tanggal_upload,
          isi: d.isi,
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
  }, []);

  // ======= SHOW MODAL DELETE =======
  const openDeleteModal = (artikel) => {
    setSelectedArtikel(artikel);
    setModalMessage("");
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedArtikel(null);
    setModalMessage("");
    setShowModal(false);
    setIsDeleting(false);
  };

  // ======= HANDLE DELETE ARTIKEL =======
  const confirmDelete = async () => {
    if (!selectedArtikel) return;
    setIsDeleting(true);

    try {
      await deleteArtikel(selectedArtikel.id);
      setData((prev) => prev.filter((a) => a.id !== selectedArtikel.id));

      setModalMessage("Artikel berhasil dihapus ✅");
      setIsSuccess(true); // tandai berhasil

      // Tutup modal otomatis setelah 1.5 detik
      setTimeout(() => {
        closeModal();
        setIsSuccess(false); // reset flag
      }, 1500);

    } catch (err) {
      setModalMessage("Gagal hapus artikel: " + err.message);
      setIsSuccess(false); // gagal
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen flex bg-white text-slate-900">
        <div className="flex-1 px-6 py-16 relative overflow-hidden">
          
          {/* HEADER */}
          <div className="mb-4">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Data Artikel
            </h1>
          </div>

          {/* 🔵 Tambah Artikel */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => navigate("/addartikel")}
              className="group relative w-full md:w-auto flex items-center justify-center gap-3 px-6 py-3 rounded-xl 
            bg-gradient-to-r from-emerald-500 to-emerald-500 font-semibold overflow-hidden transition-all duration-300 
            hover:scale-105 active:scale-95 text-white"
            >
              <span className="text-xl">📝</span>
              <span>Tambah Artikel</span>
            </button>
          </div>

          {/* TABLE */}
          <div className="relative group bg-slate-50 backdrop-blur-lg rounded-2xl border border-slate-300 overflow-x-auto shadow-lg">
            {/* HEADER TABLE */}
            <div className="grid grid-cols-6 p-4 text-sm text-slate-500 border-b border-slate-200 min-w-[800px] font-medium">
              <p>Foto</p>
              <p>Judul</p>
              <p>Penulis</p>
              <p>Tanggal Upload</p>
              <p>Isi</p>
              <p>Action</p>
            </div>

            {/* DATA */}
            {data.length === 0 ? (
              <p className="p-6 text-center text-slate-500">Belum ada data</p>
            ) : (
              data.map((d, i) => (
                <div
                  key={i}
                  className="grid grid-cols-6 items-center p-4 border-b border-slate-200 min-w-[800px]
                       hover:bg-slate-50 hover:shadow-lg hover:shadow-blue-600/20 transition-all duration-300 rounded-xl"
                >
                  <img
                    src={d.foto || "https://via.placeholder.com/100"}
                    onError={(e) => (e.target.src = "https://via.placeholder.com/100")}
                    className="w-12 h-12 object-cover rounded-lg shadow-md"
                  />

                  <p>{d.judul}</p>
                  <p>{d.penulis}</p>
                  <p>
                    {d.tanggal_upload
                      ? new Date(d.tanggal_upload).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })
                      : "-"}
                  </p>
                  <p className="truncate max-w-[200px]">{d.isi}</p>

                  <div className="flex flex-col md:flex-row gap-2">
                    <button
                      onClick={() => navigate(`/ubahartikel/${d.id}`)}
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
                  {modalMessage ? "Hasil:" : "Yakin ingin menghapus artikel ini?"}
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
                ) : !isSuccess ? (
                  // Kalau gagal, tombol Tutup muncul
                  <button
                    onClick={closeModal}
                    className="bg-blue-600 px-4 py-2 rounded-lg text-white font-semibold hover:scale-105 transition"
                  >
                    Tutup
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}