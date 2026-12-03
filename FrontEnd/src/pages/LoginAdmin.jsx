import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { loginUser } from "../api/api"

export default function LoginAdmin() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Username & Password wajib diisi")
      return
    }

    setLoading(true)
    setError("")

    try {
      const res = await loginUser({
        username,
        password,
      })

      if (res.status === "success") {
        if (res.role !== "admin" && res.role !== "guru") {
          setError("Akun ini tidak memiliki akses. Gunakan Login Orang Tua.")
          return
        }

        localStorage.setItem("user", JSON.stringify(res.data))
        localStorage.setItem("role", res.role)
        localStorage.setItem("token", res.token)

        if (res.role === "admin") {
          navigate("/adminhome")
        } else if (res.role === "guru") {
          navigate("/guru")
        }

      } else {
        setError(res.message)
      }

    } catch (err) {
      setError("Server error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-white text-slate-900 px-4">

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white backdrop-blur-xl p-6 rounded-2xl border border-slate-200 w-full max-w-md shadow-sm"
      >
        <h1 className="text-xl font-bold text-center mb-6 text-blue-600">
          Login Admin / Guru
        </h1>

        <input
          type="text"
          placeholder="Username / Nama Guru"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full p-3 mb-4 rounded-lg bg-slate-50 border border-slate-200"
        />

        <input
          type="password"
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          placeholder="Password / NUPTK"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 mb-4 rounded-lg bg-slate-50 border border-slate-200"
        />

        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
        >
          {loading ? "Loading..." : "Login"}
        </button>
      </motion.div>
    </div>
  )
}