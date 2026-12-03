import { useState } from "react";
import emailjs from "@emailjs/browser";
import { motion } from "framer-motion";

export default function ContactHero() {
  // ================= STATE =================
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [identitas, setIdentitas] = useState({
    email: "",
    alamat: "",
    telepon: "",
  });

  // ================= HANDLE INPUT =================
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // ================= FETCH API =================


  // ================= SUBMIT =================
  const handleSubmit = (e) => {
    e.preventDefault();

    // VALIDASI
    if (!form.name || !form.email || !form.message) {
      alert("Semua field wajib diisi!");
      return;
    }

    emailjs
      .send(
        "service_mr4",
        "template_diwbyo2",
        {
          name: form.name,
          email: form.email,
          message: form.message,
        },
        "XY0qy8JKTPjFN75-e"
      )
      .then(() => {
        alert("Message sent successfully!");
        setForm({ name: "", email: "", message: "" });
      })
      .catch(() => {
        alert("Failed to send message");
      });
  };

  // ================= FORMAT WA =================
  const formatPhone = (phone) => {
    if (!phone) return "";

    const str = String(phone); // 🔥 paksa jadi string

    return str.startsWith("0")
      ? "62" + str.slice(1)
      : str;
  };

  // ================= UI =================
  return (
    <div className=" bg-white text-slate-900 p-6 pt-24">

      {/* HEADER */}
      <div className="max-w-6xl mx-auto mb-10">
        <h1 className="text-3xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-600 bg-clip-text text-transparent">
          Hubungi Kami
        </h1>

        <p className="text-slate-500 mt-6">
          Kirim pesan kepada kami terkait informasi sekolah, kerjasama, atau pertanyaan lainnya.
        </p>
      </div>

      {/* GRID */}
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6">


        {/* RIGHT */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="bg-white backdrop-blur-xl p-6 rounded-3xl border border-slate-200 shadow-sm"
        >
          <h2 className="text-indigo-600 uppercase text-sm mb-4">
            Kirim Pesan
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Nama"
              className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-600 outline-none"
            />

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
              className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-600 outline-none"
            />

            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              rows="5"
              placeholder="Tulis pesan..."
              className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-600 outline-none"
            />

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white"
            >
              Kirim Pesan
            </motion.button>

          </form>
        </motion.div>

      </div>
    </div>
  );
}