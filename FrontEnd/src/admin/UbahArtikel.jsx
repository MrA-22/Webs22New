import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { getArtikelById, updateArtikel } from "../api/api";
import AdminLayout from "../components/layout/AdminLayout";

export default function UbahArtikel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    tanggal_upload: null,
    isi: "",
    foto: null,
    preview: null
  });

  // CURSOR GLOW

  // LOAD DATA ARTIKEL
  useEffect(() => {
    getArtikelById(id)
      .then(res => {
        const data = res.data || res;
        setForm({
          judul: data.judul || "",
          penulis: data.penulis || "",
          tanggal_upload: data.tanggal_upload ? new Date(data.tanggal_upload) : new Date(),
          isi: data.isi || "",
          foto: null,
          preview: data.foto_url || data.foto || null
        });
      })
      .catch(err => {
        console.error(err);
        setModalMessage("Gagal memuat data artikel");
        setShowModal(true);
      });
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  
  const handleFoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm({ ...form, foto: file, preview: reader.result });
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();
      formData.append("judul", form.judul);
      formData.append("penulis", form.penulis);
      formData.append(
        "tanggal_upload", 
        form.tanggal_upload instanceof Date 
          ? form.tanggal_upload.toISOString().split("T")[0] 
          : form.tanggal_upload
      );
      formData.append("isi", form.isi);
      if (form.foto) formData.append("foto", form.foto);

      // Pastikan fungsi API update artikel Anda sesuai (misal: updateArtikelFormData atau updateArtikel)
      const data = await updateArtikelFormData(id, formData);

      if (data.status === "success") {
        setModalMessage("Data artikel berhasil diubah!");
      } else if (data.errors) {
        const messages = Object.values(data.errors).flat().join(", ");
        setModalMessage(messages);
      } else {
        setModalMessage(data.message || "Gagal update data artikel");
      }

      setShowModal(true);
    } catch (err) {
      setModalMessage(err.message || "Terjadi error pada server");
      setShowModal(true);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen flex bg-white text-slate-900">

        <div className="flex-1 px-6 py-16 relative overflow-hidden">
          
          {/* TITLE */}
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Ubah Artikel
          </h1>

          {/* FORM CARD */}
          <div className="max-w-4xl mx-auto bg-slate-50 backdrop-blur-lg p-8 rounded-3xl border border-slate-300 shadow-lg transition hover:shadow-blue-600/20">
            <div className="grid md:grid-cols-2 gap-6">
              {/* FOTO */}
              <div className="col-span-2 text-center">
                <img
                  src={form.preview || "https://via.placeholder.com/150"}
                  alt="Preview"
                  className="w-32 h-32 object-cover rounded-2xl mx-auto mb-3 shadow-lg transition-transform duration-300 hover:scale-105"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFoto}
                  className="w-full text-sm text-slate-600 bg-slate-50 border border-slate-300 rounded-lg p-2 cursor-pointer hover:bg-slate-100 transition"
                />
              </div>

              <Input name="judul" value={form.judul} onChange={handleChange} placeholder="Judul Artikel" full />
              <Input name="penulis" value={form.penulis} onChange={handleChange} placeholder="Penulis" />

              {/* DATE PICKER */}
              <div className="flex flex-col">
                <label className="mb-1 text-slate-500 text-sm font-medium">Tanggal Upload</label>
                <DatePicker
                  selected={form.tanggal_upload}
                  onChange={(date) => setForm({ ...form, tanggal_upload: date })}
                  dateFormat="dd/MM/yyyy"
                  className="w-full p-3 rounded-xl bg-white border border-slate-200 text-slate-900
                             focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition shadow-sm"
                  placeholderText="dd/mm/yyyy"
                />
              </div>

              {/* ISI ARTIKEL */}
              <InputArea name="isi" value={form.isi} onChange={handleChange} placeholder="Isi Artikel" full />
            </div>

            {/* BUTTONS */}
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleSubmit}
                className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl font-semibold hover:scale-105 hover:shadow-lg hover:shadow-blue-600/30 transition-all duration-300 text-white"
              >
                💾 Simpan Perubahan
              </button>
              <button
                onClick={() => navigate(-1)}
                className="flex-1 py-3 bg-slate-200 rounded-xl hover:bg-slate-200 transition"
              >
                ⬅ Kembali
              </button>
            </div>

            {/* MODAL */}
            {showModal && (
              <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 z-50">
                <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-lg w-80 text-center">
                  <p className="mb-4 text-slate-900">{modalMessage}</p>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      navigate("/artikelpanel"); // Sesuaikan route panel artikel Anda jika berbeda
                    }}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition text-white font-semibold"
                  >
                    OK
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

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

function InputArea({ name, value, onChange, placeholder, full }) {
  return (
    <div className={`${full ? "col-span-2" : ""} flex flex-col`}>
      <label className="mb-1 text-slate-500 text-sm font-medium">{placeholder}</label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full p-3 rounded-xl bg-white border border-slate-200
                   focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none
                   transition placeholder-slate-400 text-slate-900 h-32 resize-y shadow-sm"
      />
    </div>
  );
}