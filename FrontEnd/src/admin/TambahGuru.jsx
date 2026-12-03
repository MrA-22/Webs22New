import { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { addGuruFormData, getMapel } from "../api/api";
import AdminLayout from "../components/layout/AdminLayout";

export default function TambahGuru() {
  const [form, setForm] = useState({
    nuptk: "",
    nama: "",
    tanggal_lahir: null,
    mengajar: "",
    alamat: "",
    nohp: "",
    foto: null,
    preview: null
  });
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [mapelList, setMapelList] = useState([]);
  // CURSOR GLOW

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm({ ...form, foto: file, preview: reader.result });
    reader.readAsDataURL(file);
  };
  useEffect(() => {
    const fetchMapel = async () => {
      try {
        const data = await getMapel();
        setMapelList(data);
      } catch (err) {
        console.error("Gagal load mapel:", err);
      }
    };
    fetchMapel();
  }, []);
  const handleSubmit = async () => {
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        if (key === "tanggal_lahir" && form[key]) {
          formData.append(key, form[key].toISOString().split("T")[0]);
        } else if (key === "nohp" && form[key]) {
          formData.append(key, form[key].replace(/\s+/g, ""));
        } else if (form[key]) {
          formData.append(key, form[key]);
        }
      });

      const data = await addGuruFormData(formData);

      setModalMessage(data.message || "Terjadi error");
      setShowModal(true);

      if (data.status === "success") {
        setForm({
          nuptk: "",
          nama: "",
          tanggal_lahir: null,
          mengajar: "",
          alamat: "",
          nohp: "",
          foto: null,
          preview: null
        });
      }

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
            Tambah Guru
          </h1>
          <p className="text-center text-slate-500 mb-10 text-sm">Tambahkan data guru baru dengan lengkap</p>

          {/* FORM CARD */}
          <div className="max-w-4xl mx-auto bg-slate-50 backdrop-blur-xl p-8 rounded-3xl border border-slate-300 shadow-lg transition hover:shadow-blue-600/20">
            <div className="grid md:grid-cols-2 gap-6">
              {/* FOTO */}
              <div className="col-span-2 text-center">
                <img
                  src={form.preview || "https://via.placeholder.com/150"}
                  className="w-32 h-32 object-cover rounded-2xl mx-auto mb-3 border border-slate-300 shadow-md"
                />
                <input type="file" accept="image/*" onChange={handleFoto} className="text-sm text-slate-500 mt-2" />
              </div>

              {/* INPUTS */}
              <Input name="nuptk" value={form.nuptk} onChange={handleChange} placeholder="nuptk" numeric />
              <Input name="nama" value={form.nama} onChange={handleChange} placeholder="Nama Guru" />

              {/* DATE PICKER */}
              <div className="flex flex-col">
                <label className="mb-1 text-slate-500 text-sm font-medium">Tanggal Lahir</label>
                <DatePicker
                  selected={form.tanggal_lahir}
                  onChange={(date) => setForm({ ...form, tanggal_lahir: date })}
                  dateFormat="dd/MM/yyyy"
                  className="w-full p-3 rounded-xl bg-white border border-slate-200 text-slate-900
                           focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition shadow-sm"
                  placeholderText="dd/mm/yyyy"
                />
              </div>
              <div className="flex flex-col">
                <label className="mb-1 text-slate-500 text-sm font-medium">Mata Pelajaran</label>
                <select
                  name="mengajar"
                  value={form.mengajar}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl bg-white border border-slate-200
               focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none
               transition placeholder-slate-400 text-slate-900 shadow-sm"
                >
                  <option value="">-- Pilih Mapel --</option>
                  {mapelList.map((m) => (
                    <option key={m.id_mapel} value={m.mapel}>
                      {m.mapel}
                    </option>
                  ))}
                </select>
              </div>
              <InputAlamat name="alamat" value={form.alamat} onChange={handleChange} placeholder="Alamat" full />
              <InputNoHP name="nohp" value={form.nohp} onChange={handleChange} placeholder="No HP" full />
            </div>

            {/* BUTTONS */}
            <div className="mt-8 flex gap-4">
              <button
                onClick={handleSubmit}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold hover:scale-105 transition shadow-lg hover:shadow-blue-600/30 text-white"
              >
                🚀 Simpan Data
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
                <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-lg w-80 text-center">
                  <p className="mb-4 text-slate-900">{modalMessage}</p>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      navigate("/gurupanel"); // pindah halaman setelah klik OK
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
      </div >
    </AdminLayout>
  );
}

/* ================= COMPONENT INPUT ================= */
function Input({ name, value, onChange, placeholder, full, numeric }) {
  const [error, setError] = useState("");

  const handleChange = (e) => {
    let val = e.target.value;

    if (numeric) {
      if (/\D/.test(val)) {
        setError("Gunakan angka saja");
        val = val.replace(/\D/g, "");
      } else {
        setError("");
      }
    }

    onChange({ target: { name, value: val } });
  };

  return (
    <div className={`${full ? "col-span-2" : ""} flex flex-col`}>
      <label className="mb-1 text-slate-500 text-sm font-medium">{placeholder}</label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={`w-full p-3 rounded-xl bg-white border border-slate-200
                   focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none
                   transition placeholder-slate-400 text-slate-900 shadow-sm`}
      />
      {error && <span className="text-red-600 text-xs mt-1">{error}</span>}
    </div>
  );
}

function InputNoHP({ name, value, onChange, placeholder, full, maxLength = 14 }) {
  const [error, setError] = useState("");

  const handleFocus = () => {
    if (!value || value === "") onChange({ target: { name, value: "+62" } });
  };

  const handleChange = (e) => {
    let val = e.target.value;

    // hapus karakter selain angka dan +
    val = val.replace(/[^\d+]/g, "");

    // pastikan diawali +62
    if (!val.startsWith("+62")) {
      val = val.replace(/^0+/, ""); // hapus leading 0
      val = "+62" + val;
    }

    // batasi panjang sesuai maxLength
    if (val.length > maxLength) val = val.slice(0, maxLength);

    // peringatan jika lebih panjang
    if (val.length > maxLength) setError(`Maksimal ${maxLength} karakter`);
    else setError("");

    onChange({ target: { name, value: val } });
  };

  return (
    <div className={`${full ? "col-span-2" : ""} flex flex-col`}>
      <label className="mb-1 text-slate-500 text-sm font-medium">{placeholder}</label>
      <input
        type="tel"
        name={name}
        value={value}
        onFocus={handleFocus}
        onChange={handleChange}
        placeholder={placeholder}
        className={`w-full p-3 rounded-xl bg-white border border-slate-200
                   focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none
                   transition placeholder-slate-400 text-slate-900 shadow-sm`}
      />
      {error && <span className="text-red-600 text-xs mt-1">{error}</span>}
    </div>
  );
}

function InputAlamat({ name, value, onChange, placeholder, full }) {
  const handleFocus = () => {
    if (!value || value === "") onChange({ target: { name, value: "Jln. " } });
  };

  return (
    <div className={`${full ? "col-span-2" : ""} flex flex-col`}>
      <label className="mb-1 text-slate-500 text-sm font-medium">{placeholder}</label>
      <input
        type="text"
        name={name}
        value={value}
        onFocus={handleFocus}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full p-3 rounded-xl bg-white border border-slate-200
                   focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none
                   transition placeholder-slate-400 text-slate-900 shadow-sm`}
      />
    </div>
  );
}