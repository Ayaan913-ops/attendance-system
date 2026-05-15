"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/client";
import { useRouter } from "next/navigation";

import {
  BookOpen,
  GraduationCap,
  CalendarCheck,
  LogOut,
  CheckCircle,
  XCircle,
} from "lucide-react";

type Subject = {
  id: string;
  subject_name: string;
  teacher_name: string;
  class: string;
};

type Attendance = {
  id: string;
  subject_name: string;
  status: string;
  created_at: string;
};

type Student = {
  id: string;
  name: string;
  email: string;
  class: string;
};

export default function StudentDashboard() {

  const supabase = createClient();
  const router = useRouter();

  const [student, setStudent] = useState<Student | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  // =========================
  // LOAD DASHBOARD
  // =========================

  useEffect(() => {

    async function loadDashboard() {

      const studentEmail = localStorage.getItem("studentEmail");

      if (!studentEmail) {
        router.push("/");
        return;
      }

      // =========================
      // GET STUDENT
      // =========================

      const { data: studentData, error: studentError } = await supabase
        .from("students")
        .select("*")
        .eq("email", studentEmail)
        .single();

      if (studentError || !studentData) {

        localStorage.removeItem("studentEmail");
        localStorage.removeItem("studentName");

        router.push("/");
        return;
      }

      setStudent(studentData);

      // =========================
      // GET SUBJECTS
      // =========================

      const { data: subjectsData } = await supabase
        .from("subjects")
        .select("*")
        .eq("class", studentData.class);

      setSubjects(subjectsData || []);

      // =========================
      // GET ATTENDANCE
      // =========================

      const { data: attendanceData } = await supabase
        .from("attendance")
        .select("*")
        .eq("student_email", studentEmail)
        .order("created_at", { ascending: false });

      setAttendance(attendanceData || []);

      setLoading(false);
    }

    loadDashboard();

  }, [router, supabase]);

  // =========================
  // ATTENDANCE %
  // =========================

  const attendancePercent = useMemo(() => {

    if (attendance.length === 0) return 0;

    const present = attendance.filter(
      (a) => a.status === "present"
    ).length;

    return Math.round((present / attendance.length) * 100);

  }, [attendance]);

  // =========================
  // GROUP ATTENDANCE
  // =========================

  const groupedAttendance = useMemo(() => {

    const grouped: Record<string, Attendance[]> = {};

    attendance.forEach((item) => {

      const date = new Date(item.created_at).toLocaleDateString();

      if (!grouped[date]) {
        grouped[date] = [];
      }

      grouped[date].push(item);

    });

    return grouped;

  }, [attendance]);

  // =========================
  // LOGOUT
  // =========================

  function handleLogout() {

    localStorage.removeItem("studentEmail");
    localStorage.removeItem("studentName");

    router.push("/");
  }

  // =========================
  // LOADING
  // =========================

  if (loading) {

    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center text-white text-2xl">
        Loading...
      </div>
    );

  }

  return (

    <div className="min-h-screen bg-[#020617] flex">

      {/* SIDEBAR */}

      <div className="w-[190px] bg-[#081028] border-r border-slate-800 p-4 flex flex-col justify-between">

        <div>

          {/* LOGO */}

          <h1 className="text-3xl font-black text-white leading-tight mb-8">
            NAS
            <br />
            ATTENDS
          </h1>

          {/* DASHBOARD BUTTON */}

          <button className="w-full bg-blue-600 text-white py-3 rounded-2xl font-semibold text-base">
            Dashboard
          </button>

        </div>

        {/* USER */}

        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-3">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">

              {student?.name?.charAt(0)}

            </div>

            <div>

              <p className="text-slate-400 text-xs">
                Logged in as
              </p>

              <h2 className="text-white font-semibold text-sm">
                {student?.name}
              </h2>

            </div>

          </div>

        </div>

      </div>

      {/* MAIN */}

      <div className="flex-1 p-5 overflow-y-auto">

        {/* TOP */}

        <div className="flex justify-between items-start mb-6">

          <div>

            <h1 className="text-4xl font-bold text-white">
              Student Dashboard
            </h1>

            <p className="text-slate-400 text-base mt-1">
              Welcome back, {student?.name} 👋
            </p>

          </div>

          {/* LOGOUT */}

          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 transition text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-semibold"
          >

            <LogOut size={18} />

            Logout

          </button>

        </div>

        {/* STATS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

          {/* SUBJECTS */}

          <div className="bg-[#081028] border border-slate-800 rounded-2xl p-5 flex justify-between items-center">

            <div>

              <p className="text-slate-400 text-base">
                Subjects
              </p>

              <h2 className="text-4xl font-bold text-white mt-2">
                {subjects.length}
              </h2>

            </div>

            <BookOpen className="text-blue-400" size={42} />

          </div>

          {/* CLASS */}

          <div className="bg-[#081028] border border-slate-800 rounded-2xl p-5 flex justify-between items-center">

            <div>

              <p className="text-slate-400 text-base">
                Class
              </p>

              <h2 className="text-4xl font-bold text-white mt-2">
                {student?.class}
              </h2>

            </div>

            <GraduationCap className="text-cyan-400" size={42} />

          </div>

          {/* ATTENDANCE */}

          <div className="bg-[#081028] border border-slate-800 rounded-2xl p-5 flex justify-between items-center">

            <div>

              <p className="text-slate-400 text-base">
                Attendance
              </p>

              <h2 className="text-4xl font-bold text-white mt-2">
                {attendancePercent}%
              </h2>

            </div>

            <CalendarCheck className="text-purple-400" size={42} />

          </div>

        </div>

        {/* SUBJECTS */}

        <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 mb-8">

          <h2 className="text-2xl font-bold text-white mb-5">
            Subjects & Teachers
          </h2>

          <div className="space-y-4">

            {subjects.map((subject) => (

              <div
                key={subject.id}
                className="bg-[#0f172a] border border-slate-800 rounded-2xl p-4"
              >

                <h3 className="text-xl font-bold text-white">
                  {subject.subject_name}
                </h3>

                <p className="text-slate-400 mt-1 text-sm">
                  Teacher: {subject.teacher_name}
                </p>

              </div>

            ))}

          </div>

        </div>

        {/* ATTENDANCE */}

        <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5">

          <h2 className="text-2xl font-bold text-white mb-5">
            Daily Attendance
          </h2>

          <div className="space-y-4">

            {Object.entries(groupedAttendance).map(([date, items]) => (

              <div
                key={date}
                className="bg-[#0f172a] border border-slate-800 rounded-2xl p-4"
              >

                <h3 className="text-white font-bold text-lg mb-4">
                  {date}
                </h3>

                <div className="flex flex-wrap gap-3">

                  {items.map((item) => (

                    <div
                      key={item.id}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium ${
                        item.status === "present"
                          ? "bg-green-600"
                          : "bg-red-600"
                      }`}
                    >

                      <span>
                        {item.subject_name}
                      </span>

                      {item.status === "present" ? (
                        <CheckCircle size={16} />
                      ) : (
                        <XCircle size={16} />
                      )}

                    </div>

                  ))}

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>

    </div>
  );
}