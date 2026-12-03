import { useState, useEffect } from "react";
import { addArtikel } from "../api/api";
import AdminLayout from "../components/layout/AdminLayout";

export default function TambahArtikel() {
  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    tanggal_upload: new Date(),
    isi: "",
    foto: null,
    preview: null,
  });
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [autoClose, setAutoClose] = useState(false); // kontrol auto-close

  // CURSOR GLOW

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleFoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () =>
      setForm({ ...form, foto: file, preview: reader.result });
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();
      formData.append("judul", form.judul);
      formData.append("penulis", form.penulis);
      formData.append(
        "tanggal_upload",
        form.tanggal_upload.toISOString().split("T")[0]
      );
      formData.append("isi", form.isi);
      if (form.foto) formData.append("foto", form.foto);

      const data = await addArtikel(formData);

      setModalMessage(data.message || "Artikel berhasil disimpan ✅");
      setShowModal(true);
      setAutoClose(true);

      if (data.data) { // <-- gunakan data.data
        setForm({
          judul: "",
          penulis: "",
          tanggal_upload: new Date(),
          isi: "",
          foto: null,
          preview: null,
        });

        setTimeout(() => {
          setShowModal(false);
          setAutoClose(false);
        }, 1500);
      } else {
        setAutoClose(false);
      }
    } catch (err) {
      setModalMessage(err.message || "Terjadi error server");
      setShowModal(true);
      setAutoClose(false);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen flex bg-white text-slate-900">
        <div className="flex-1 px-6 py-16 relative overflow-hidden">
          {/* CURSOR EFFECT */}

          {/* TITLE */}
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Tambah Artikel
          </h1>
          <p className="text-center text-slate-500 mb-10 text-sm">
            Tambahkan data artikel baru
          </p>

          {/* FORM CARD */}
          <div className="max-w-4xl mx-auto bg-slate-50 backdrop-blur-xl p-8 rounded-3xl border border-slate-300 shadow-lg transition hover:shadow-blue-600/20">
            <div className="grid md:grid-cols-2 gap-6">
              {/* FOTO */}
              <div className="col-span-2 text-center">
                <img
                  src={form.preview || "https://via.placeholder.com/150"}
                  className="w-32 h-32 object-cover rounded-2xl mx-auto mb-3 border border-slate-300 shadow-md"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFoto}
                  className="text-sm text-slate-500 mt-2"
                />
              </div>

              {/* INPUTS */}
              <Input
                name="judul"
                value={form.judul}
                onChange={handleChange}
                placeholder="Judul Artikel"
                full
              />
              <Input
                name="penulis"
                value={form.penulis}
                onChange={handleChange}
                placeholder="Penulis"
              />

              {/* TANGGAL */}
              <div className="flex flex-col">
                <label className="mb-1 text-slate-500 text-sm font-medium">
                  Tanggal
                </label>
                <input
                  type="text"
                  value={form.tanggal_upload.toLocaleDateString("id-ID")}
                  disabled
                  className="w-full p-3 rounded-xl bg-white border border-slate-200 text-slate-900 shadow-sm"
                />
              </div>

              {/* ISI */}
              <div className="col-span-2 flex flex-col">
                <label className="mb-1 text-slate-500 text-sm font-medium">
                  Isi
                </label>
                <textarea
                  name="isi"
                  value={form.isi}
                  onChange={handleChange}
                  placeholder="Isi artikel"
                  className="w-full p-3 rounded-xl bg-white border border-slate-200 text-slate-900
                           focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition resize-y h-32 shadow-sm"
                />
              </div>
            </div>

            {/* BUTTONS */}
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleSubmit}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold hover:scale-105 transition shadow-lg hover:shadow-blue-600/30 text-white"
              >
                🚀 Simpan Artikel
              </button>
              <button
                onClick={() => window.history.back()}
                className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 transition"
              >
                ⬅ Kembali
              </button>
            </div>

            {/* MODAL */}
            {showModal && (
              <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 z-50">
                <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-lg w-80 text-center transition-all">
                  <p className="mb-4 text-slate-900">{modalMessage}</p>
                  {!autoClose && (
                    <button
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition text-white font-semibold"
                    >
                      OK
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

/* ================= COMPONENT INPUT ================= */
function Input({ name, value, onChange, placeholder, full }) {
  return (
    <div className={`${full ? "col-span-2" : ""} flex flex-col`}>
      <label className="mb-1 text-slate-500 text-sm font-medium">{placeholder}</label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full p-3 rounded-xl bg-white border border-slate-200
                   focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none
                   transition placeholder-slate-400 text-slate-900 shadow-sm"
      />
    </div>
  );
}