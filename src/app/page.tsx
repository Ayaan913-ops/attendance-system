"use client";

import { useState } from "react";
import { createClient } from "@/lib/client";
import { useRouter } from "next/navigation";

export default function Home() {

  const supabase = createClient();
  const router = useRouter();

  const [role, setRole] = useState("teacher");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {

    // =========================
    // BASIC CHECK
    // =========================

    if (!email) {
      alert("Please enter email");
      return;
    }

    if (role !== "student" && !password) {
      alert("Please enter password");
      return;
    }

    setLoading(true);

    const lowerEmail = email.trim().toLowerCase();

    // =========================
    // TEACHER LOGIN
    // =========================

    if (role === "teacher") {

      const { data: teacher, error } = await supabase
        .from("teachers")
        .select("*")
        .eq("email", lowerEmail)
        .eq("password", password)
        .single();

      if (error || !teacher) {
        alert("Invalid teacher email or password");
        setLoading(false);
        return;
      }

      // SAVE LOGIN
      localStorage.setItem("teacherEmail", lowerEmail);
      localStorage.setItem("teacherName", teacher.name);

      router.push("/dashboard");
      return;
    }

    // =========================
    // ADMIN LOGIN
    // =========================

    if (role === "admin") {

      if (
        lowerEmail === "haqueayaan90@gmail.com" &&
        password === "Anue123@#456"
      ) {

        localStorage.setItem("adminLoggedIn", "true");

        router.push("/admin-dashboard");

      } else {

        alert("Invalid admin credentials");

      }

      setLoading(false);
      return;
    }

    // =========================
    // STUDENT LOGIN
    // =========================

    if (role === "student") {

      const { data: student, error } = await supabase
        .from("students")
        .select("*")
        .eq("email", lowerEmail)
        .single();

      if (error || !student) {
        alert("Student email not found");
        setLoading(false);
        return;
      }

      // SAVE LOGIN
      localStorage.setItem("studentEmail", lowerEmail);
      localStorage.setItem("studentName", student.name);

      router.push("/student-dashboard");
      return;
    }

    setLoading(false);
  }

  return (

    <div className="min-h-screen bg-[#020617] flex items-center justify-center px-4">

      <div className="bg-[#0f172a] border border-slate-800 w-full max-w-md rounded-3xl p-8 shadow-2xl">

        {/* TITLE */}

        <h1 className="text-4xl font-bold text-center text-white mb-2">
          NAS ATTENDS
        </h1>

        <p className="text-slate-400 text-center mb-8">
          Smart Attendance Management System
        </p>

        {/* ROLE SELECTOR */}

        <div className="flex bg-slate-800 rounded-xl p-1 mb-6">

          <button
            onClick={() => setRole("admin")}
            className={`flex-1 py-2 rounded-lg transition font-medium ${
              role === "admin"
                ? "bg-blue-600 text-white"
                : "text-slate-300"
            }`}
          >
            Admin
          </button>

          <button
            onClick={() => setRole("teacher")}
            className={`flex-1 py-2 rounded-lg transition font-medium ${
              role === "teacher"
                ? "bg-blue-600 text-white"
                : "text-slate-300"
            }`}
          >
            Teacher
          </button>

          <button
            onClick={() => setRole("student")}
            className={`flex-1 py-2 rounded-lg transition font-medium ${
              role === "student"
                ? "bg-blue-600 text-white"
                : "text-slate-300"
            }`}
          >
            Student
          </button>

        </div>

        {/* EMAIL */}

        <input
          type="email"
          placeholder="Enter Email"
          className="w-full p-3 mb-4 rounded-xl bg-slate-800 border border-slate-700 text-white outline-none focus:border-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* PASSWORD */}

        {role !== "student" && (

          <input
            type="password"
            placeholder="Enter Password"
            className="w-full p-3 mb-6 rounded-xl bg-slate-800 border border-slate-700 text-white outline-none focus:border-blue-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

        )}

        {/* LOGIN BUTTON */}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 transition text-white py-3 rounded-xl font-semibold disabled:opacity-50"
        >
          {loading ? "Logging in..." : `Login as ${role}`}
        </button>

      </div>

    </div>

  );
}