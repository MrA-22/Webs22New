// src/api/api.js
// Alamat API bisa diatur lewat .env FrontEnd (VITE_API_URL), default ke server produksi.
const API_ROOT = (import.meta.env.VITE_API_URL || "https://data.mrapro.site").replace(/\/$/, "");
const BASE_URL = `${API_ROOT}/api`;
const BASE_STORAGE_URL = `${API_ROOT}/uploads`;

// ---------- Token login (disimpan saat login admin/guru) ----------
const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// Sesi habis / token tidak valid -> bersihkan data login lalu arahkan ke halaman login
function handleUnauthorized(res) {
    if (res.status === 401 && !window.location.pathname.startsWith("/login")) {
        localStorage.clear();
        window.location.href = "/loginadmin";
    }
}

async function parseResponse(res, pesanNonJson) {
    handleUnauthorized(res);
    const text = await res.text();

    try {
        return JSON.parse(text);
    } catch {
        console.error("Bukan JSON:", text);
        return { status: "error", message: pesanNonJson };
    }
}

async function request(url, options = {}) {
    try {
        const { headers: extraHeaders, ...rest } = options;
        const isFormData = rest.body instanceof FormData;

        const res = await fetch(`${BASE_URL}${url}`, {
            ...rest,
            headers: {
                Accept: "application/json",
                ...(isFormData ? {} : { "Content-Type": "application/json" }),
                ...authHeaders(),
                ...extraHeaders,
            },
        });

        return await parseResponse(res, "Response bukan JSON");
    } catch (err) {
        console.error("API ERROR:", err);
        return { status: "error", message: err.message };
    }
}

// Kirim FormData (jangan set Content-Type manual: browser mengatur boundary)
async function sendForm(path, formData, pesanNonJson) {
    try {
        const res = await fetch(`${BASE_URL}${path}`, {
            method: "POST",
            body: formData,
            headers: { Accept: "application/json", ...authHeaders() },
        });

        return await parseResponse(res, pesanNonJson);
    } catch (err) {
        console.error("Fetch error:", err);
        return { status: "error", message: "Terjadi error koneksi ke server" };
    }
}

// ==================== AUTH ====================
export const loginUser = (data) =>
    request("/login", {
        method: "POST",
        body: JSON.stringify(data),
    });

//============= Guru, Siswa, Artikel (pakai FormData) =============
export const addSiswaFormData = (formData) =>
    sendForm("/siswa", formData, "Data Tidak Lengkap!!!");

export const addGuruFormData = (formData) =>
    sendForm("/guru", formData, "Server tidak merespon JSON, cek console");

export const updateGuruFormData = (id, formData) =>
    sendForm(`/guru/${id}`, formData, "Gagal memproses response server (Bukan JSON)");

export const addArtikel = (formData) =>
    sendForm("/artikel", formData, "Data Tidak Lengkap!!!");

export const updateArtikel = (id, formData) =>
    sendForm(`/artikel/${id}`, formData, "Data Tidak Lengkap!!!");

// ==================== DASHBOARD ====================
export const getDashboard = () => request("/dashboard");
// ==================== GURU ====================
export const getGuru = () => request("/guru");
export const getGuruById = (id) => request(`/guru/${id}`);

export const updateGuru = (id, data) => request(`/guru/${id}`, { method: "POST", body: JSON.stringify(data) });
export const deleteGuru = (id) => request(`/guru/${id}`, { method: "DELETE" });

// ==================== SISWA ====================
export const getSiswa = () => request("/siswa");
export const getSiswaById = (id) => request(`/siswa/${id}`);
export const addSiswa = (data) => request("/siswa", { method: "POST", body: JSON.stringify(data) });
export const updateSiswa = (id, data) => request(`/siswa/${id}`, { method: "POST", body: JSON.stringify(data) });
export const deleteSiswa = (id) => request(`/siswa/${id}`, { method: "DELETE" });

// ==================== MAPEL ====================
export const getMapel = () => request("/mapel");
export const addMapel = (data) => request("/mapel", { method: "POST", body: JSON.stringify(data) });

// ==================== KELAS ====================
export const getKelas = () => request("/kelas");
export const addKelas = (data) => request("/kelas", { method: "POST", body: JSON.stringify(data) });
export async function updateKelas(id, data) {
    return request(`/kelas/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    });
}
// ==================== NILAI ====================
export const getNilai = () => request("/nilai");
export const addNilai = (data) => request("/nilai", { method: "POST", body: JSON.stringify(data) });
export const deleteNilai = (id) => request(`/nilai/${id}`, { method: "DELETE" });

export const updateNilai = (id, data) =>
    request(`/nilai/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    });

export const rekapNilai = () => request("/rekap-nilai");
// ==================== JADWAL ====================
export const getJadwal = () => request("/jadwal");
export const addJadwal = (data) => request("/jadwal", { method: "POST", body: JSON.stringify(data) });
export const deleteJadwal = (id) => request(`/jadwal/${id}`, { method: "DELETE" });
export const resetJadwal = (data) => request("/jadwal/reset", { method: "POST", body: JSON.stringify(data) });

// ==================== IDENTITAS ====================
export const getIdentitas = () => request("/identitas");
export const updateIdentitas = (data) => request("/identitas/update", { method: "POST", body: JSON.stringify(data) });
export const jadwalHariIni = () => request("/jadwal-hari-ini");

// ==================== LATAR ====================
export const getLatar = () => request("/latar");
export const updateLatar = (formData) =>
    request("/latar/update", {
        method: "POST",
        body: formData // ✅ LANGSUNG kirim FormData
    });

// ==================== ARTIKEL ====================
export const getArtikel = () => request("/artikel");
export const getArtikelById = (id) => request(`/artikel/${id}`);

export const deleteArtikel = (id) => request(`/artikel/${id}`, { method: "DELETE" });

export const updateSiswaFormData = (id, data) => updateSiswa(id, data);

export const getFotoSiswaUrl = (filename) => {
  return `${BASE_STORAGE_URL}/Gambar_Siswa/${filename}`;
};