"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";
import { useRouter } from "next/navigation";
import { BookOpen, GraduationCap, CalendarCheck } from "lucide-react";

type Subject = {
  subject_name: string;
  teacher_name: string;
};

export default function StudentDashboard() {
  const supabase = createClient();
  const router = useRouter();

  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentClass, setStudentClass] = useState("");

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [attendancePercent, setAttendancePercent] = useState(0);

  async function loadDashboard() {
    const email = localStorage.getItem("studentEmail");

    if (!email) {
      router.push("/");
      return;
    }

    setStudentEmail(email);

    // =========================
    // FETCH STUDENT
    // =========================

    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("*")
      .eq("email", email)
      .single();

    if (studentError || !student) {
      router.push("/");
      return;
    }

    setStudentName(student.name);
    setStudentClass(student.class);

    // =========================
    // FETCH SUBJECTS
    // =========================

    const { data: subjectData, error: subjectError } = await supabase
      .from("student_subjects")
      .select(`
        id,
        subjects (
          subject_name,
          teacher_name
        )
      `)
      .eq("student_id", student.id);

    if (subjectError) {
      console.log(subjectError);
    }

    const formattedSubjects =
      subjectData?.map((item: any) => ({
        subject_name: item.subjects?.subject_name,
        teacher_name: item.subjects?.teacher_name,
      })) || [];

    setSubjects(formattedSubjects);

    // =========================
    // FETCH ATTENDANCE
    // =========================

    const { data: attendanceData } = await supabase
      .from("attendance")
      .select("*")
      .eq("student_id", student.id);

    if (attendanceData && attendanceData.length > 0) {
      const present = attendanceData.filter(
        (a: any) => a.status === "Present"
      ).length;

      const percent = Math.round(
        (present / attendanceData.length) * 100
      );

      setAttendancePercent(percent);
    } else {
      setAttendancePercent(0);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function handleLogout() {
    localStorage.removeItem("studentEmail");
    localStorage.removeItem("studentName");

    router.push("/");
  }

  return (
    <div className="min-h-screen bg-[#020617] text-white flex">

      {/* SIDEBAR */}

      <div className="w-[220px] bg-[#081028] border-r border-slate-800 p-5">

        <h1 className="text-4xl font-extrabold leading-tight mb-10">
          NAS
          <br />
          ATTENDS
        </h1>

        <button className="w-full bg-blue-600 py-3 rounded-2xl font-semibold">
          Dashboard
        </button>

      </div>

      {/* MAIN */}

      <div className="flex-1 p-6">

        {/* TOP */}

        <div className="flex justify-between items-start mb-6">

          <div>
            <h1 className="text-5xl font-extrabold">
              Student Dashboard
            </h1>

            <p className="text-slate-400 mt-2 text-lg">
              Welcome back, {studentName} 👋
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 transition px-6 py-3 rounded-2xl font-semibold"
          >
            Logout
          </button>

        </div>

        {/* CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

          <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 flex justify-between items-center">
            <div>
              <p className="text-slate-400 text-lg">
                Subjects
              </p>

              <h2 className="text-5xl font-bold mt-2">
                {subjects.length}
              </h2>
            </div>

            <BookOpen size={50} className="text-blue-400" />
          </div>

          <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 flex justify-between items-center">
            <div>
              <p className="text-slate-400 text-lg">
                Class
              </p>

              <h2 className="text-5xl font-bold mt-2">
                {studentClass}
              </h2>
            </div>

            <GraduationCap size={50} className="text-cyan-400" />
          </div>

          <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 flex justify-between items-center">
            <div>
              <p className="text-slate-400 text-lg">
                Attendance
              </p>

              <h2 className="text-5xl font-bold mt-2">
                {attendancePercent}%
              </h2>
            </div>

            <CalendarCheck size={50} className="text-purple-400" />
          </div>

        </div>

        {/* SUBJECTS */}

        <div className="bg-[#081028] border border-slate-800 rounded-3xl p-6">

          <h2 className="text-3xl font-bold mb-6">
            Subjects & Teachers
          </h2>

          <div className="space-y-4">

            {subjects.length > 0 ? (
              subjects.map((subject, index) => (

                <div
                  key={index}
                  className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5"
                >

                  <h3 className="text-2xl font-bold">
                    {subject.subject_name}
                  </h3>

                  <p className="text-slate-400 mt-2 text-lg">
                    Teacher: {subject.teacher_name}
                  </p>

                </div>

              ))
            ) : (
              <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 text-center text-slate-400">
                No subjects assigned yet.
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}