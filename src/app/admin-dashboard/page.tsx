"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/client";
import { useEffect } from "react";

export default function AdminDashboard() {

  const router = useRouter();
  const supabase = createClient();

  // =========================
  // SECURITY CHECK
  // =========================

  useEffect(() => {

    const adminLoggedIn = localStorage.getItem("adminLoggedIn");

    // IF NOT LOGGED IN
    if (adminLoggedIn !== "true") {

      router.push("/");
      return;

    }

  }, [router]);

  // =========================
  // LOGOUT
  // =========================

  async function handleLogout() {

    // REMOVE ADMIN SESSION
    localStorage.removeItem("adminLoggedIn");

    // SIGN OUT
    await supabase.auth.signOut();

    router.push("/");
  }

  return (

    <div className="min-h-screen bg-slate-900 text-white flex">

      {/* SIDEBAR */}

      <div className="w-[240px] bg-slate-800 p-6 border-r border-slate-700">

        {/* LOGO */}

        <h1 className="text-3xl font-bold mb-10">
          NAS ATTENDS
        </h1>

        {/* NAVIGATION */}

        <div className="space-y-4">

          <Link href="/admin-dashboard">

            <button className="w-full text-left bg-blue-600 p-3 rounded-xl font-medium">
              Dashboard
            </button>

          </Link>

          <Link href="/admin-dashboard/students">

            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-xl transition">
              Students
            </button>

          </Link>

          <Link href="/admin-dashboard/teachers">

            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-xl transition">
              Teachers
            </button>

          </Link>

          <Link href="/admin-dashboard/subjects">

            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-xl transition">
              Subjects
            </button>

          </Link>

          <Link href="/admin-dashboard/assign-subjects">

            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-xl transition">
              Assign Subjects
            </button>

          </Link>

          <button className="w-full text-left hover:bg-slate-700 p-3 rounded-xl transition">
            Attendance
          </button>

          <button className="w-full text-left hover:bg-slate-700 p-3 rounded-xl transition">
            Reports
          </button>

        </div>

      </div>

      {/* MAIN CONTENT */}

      <div className="flex-1 p-8">

        {/* TOPBAR */}

        <div className="flex justify-between items-center mb-10">

          <div>

            <h1 className="text-4xl font-bold">
              Admin Dashboard
            </h1>

            <p className="text-slate-400 mt-2">
              Welcome back Admin 👋
            </p>

          </div>

          {/* LOGOUT */}

          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-xl transition"
          >
            Logout
          </button>

        </div>

        {/* DASHBOARD CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* STUDENTS */}

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">

            <h2 className="text-slate-400 mb-2">
              Total Students
            </h2>

            <p className="text-4xl font-bold">
              0
            </p>

          </div>

          {/* SUBJECTS */}

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">

            <h2 className="text-slate-400 mb-2">
              Total Subjects
            </h2>

            <p className="text-4xl font-bold">
              0
            </p>

          </div>

          {/* ATTENDANCE */}

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">

            <h2 className="text-slate-400 mb-2">
              Attendance Today
            </h2>

            <p className="text-4xl font-bold">
              0%
            </p>

          </div>

        </div>

        {/* WELCOME BOX */}

        <div className="bg-slate-800 p-6 rounded-2xl mt-8 border border-slate-700">

          <h2 className="text-2xl font-semibold mb-2">
            Coaching Attendance ERP 🚀
          </h2>

          <p className="text-slate-400">
            Manage students, subjects, attendance, and reports from one place.
          </p>

        </div>

      </div>

    </div>
  );
}