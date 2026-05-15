"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  Users,
  GraduationCap,
  LayoutDashboard,
  ClipboardCheck,
  LogOut,
} from "lucide-react";

type Subject = {
  id: string;
  subject_name: string;
  class: string;
  teacher_name: string;
};

type Student = {
  id: string;
  name: string;
  class: string;
};

export default function DashboardPage() {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [teacherName, setTeacherName] =
    useState("Teacher");

  const [teacherEmail, setTeacherEmail] =
    useState("");

  const [subjects, setSubjects] = useState<
    Subject[]
  >([]);

  const [students, setStudents] = useState<
    Student[]
  >([]);

  const [selectedClass, setSelectedClass] =
    useState("");

  const [selectedSubject, setSelectedSubject] =
    useState("");

  async function loadDashboard() {
    try {
      setLoading(true);

      // GET EMAIL FROM LOCAL STORAGE
      const email =
        localStorage.getItem("teacherEmail") || "";

      if (!email) {
        router.push("/");
        return;
      }

      setTeacherEmail(email);

      // GET TEACHERS
      const {
        data: allTeachers,
        error: teacherError,
      } = await supabase
        .from("teachers")
        .select("*");

      if (teacherError) {
        console.log(teacherError);
      }

      // MATCH TEACHER
      const teacherData = allTeachers?.find(
        (teacher) =>
          teacher.email
            ?.trim()
            .toLowerCase() ===
          email.trim().toLowerCase()
      );

      if (!teacherData) {
        console.log("Teacher not found");
      }

      const currentTeacherName =
        teacherData?.name || "Teacher";

      setTeacherName(currentTeacherName);

      // GET SUBJECTS
      const {
        data: allSubjects,
        error: subjectError,
      } = await supabase
        .from("subjects")
        .select("*");

      if (subjectError) {
        console.log(subjectError);
      }

      // FILTER SUBJECTS
      const filteredSubjects =
        allSubjects?.filter(
          (subject) =>
            subject.teacher_name
              ?.trim()
              .toLowerCase() ===
            currentTeacherName
              .trim()
              .toLowerCase()
        ) || [];

      setSubjects(filteredSubjects);

      // GET CLASSES
      const teacherClasses = [
        ...new Set(
          filteredSubjects.map((s) => s.class)
        ),
      ];

      // GET STUDENTS
      if (teacherClasses.length > 0) {
        const {
          data: studentData,
          error: studentError,
        } = await supabase
          .from("students")
          .select("*")
          .in("class", teacherClasses);

        if (studentError) {
          console.log(studentError);
        }

        setStudents(studentData || []);
      } else {
        setStudents([]);
      }

      setLoading(false);

    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  }

useEffect(() => {
  const fetchData = async () => {
    await loadDashboard();
  };

  fetchData();
}, []);

  // FILTER STUDENTS
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {

      const classMatch = selectedClass
        ? student.class === selectedClass
        : true;

      const subjectMatch = selectedSubject
        ? subjects.some(
            (s) =>
              s.subject_name ===
                selectedSubject &&
              s.class === student.class
          )
        : true;

      return classMatch && subjectMatch;

    });
  }, [
    students,
    selectedClass,
    selectedSubject,
    subjects,
  ]);

  // UNIQUE CLASSES
  const uniqueClasses = [
    ...new Set(subjects.map((s) => s.class)),
  ];

  // UNIQUE SUBJECTS
  const uniqueSubjects = [
    ...new Set(
      subjects
        .filter((s) =>
          selectedClass
            ? s.class === selectedClass
            : true
        )
        .map((s) => s.subject_name)
    ),
  ];

  // LOGOUT
  async function handleLogout() {
    localStorage.removeItem("teacherEmail");
    localStorage.removeItem("teacherName");

    router.push("/");
  }

  // LOADING
  if (loading) {
    return (
      <div className="h-screen bg-[#020817] flex items-center justify-center text-white text-xl font-bold">
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020817] text-white flex">

      {/* SIDEBAR */}

      <div className="w-[220px] bg-[#081028] border-r border-slate-800 flex flex-col justify-between p-4">

        <div>

          <div className="mb-8">

            <h1 className="text-3xl font-black leading-tight">
              NAS
              <br />
              ATTENDS
            </h1>

          </div>

          <div className="space-y-2">

            <button className="w-full bg-blue-600 p-3 rounded-2xl flex items-center gap-3 font-semibold text-sm">

              <LayoutDashboard size={18} />
              Dashboard

            </button>

<Link href="/dashboard/attendance">

  <button className="w-full hover:bg-slate-800 p-3 rounded-2xl flex items-center gap-3 font-semibold text-sm transition">

    <ClipboardCheck size={18} />
    Attendance

  </button>

</Link>

          </div>

        </div>

        {/* PROFILE */}

        <div className="bg-slate-900 border border-slate-700 rounded-3xl p-4">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center font-bold text-lg">

              {teacherName.charAt(0)}

            </div>

            <div>

              <p className="text-xs text-slate-400">
                Logged in as
              </p>

              <h2 className="font-bold text-sm">
                {teacherName}
              </h2>

            </div>

          </div>

          <p className="text-xs text-slate-400 mt-3 truncate">
            {teacherEmail}
          </p>

        </div>

      </div>

      {/* MAIN */}

      <div className="flex-1 p-5 overflow-y-auto">

        {/* HEADER */}

        <div className="flex justify-between items-center mb-5">

          <div>

            <h1 className="text-4xl font-black">
              Teacher Dashboard
            </h1>

            <p className="text-slate-400 mt-1 text-sm">
              Welcome back, {teacherName} ✨
            </p>

          </div>

          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold"
          >

            <LogOut size={16} />
            Logout

          </button>

        </div>

        {/* STATS */}

        <div className="grid grid-cols-3 gap-4 mb-5">

          <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 flex justify-between items-center">

            <div>

              <p className="text-slate-400 text-sm">
                Subjects
              </p>

              <h2 className="text-4xl font-black mt-1">
                {subjects.length}
              </h2>

            </div>

            <BookOpen
              className="text-blue-400"
              size={34}
            />

          </div>

          <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 flex justify-between items-center">

            <div>

              <p className="text-slate-400 text-sm">
                Students
              </p>

              <h2 className="text-4xl font-black mt-1">
                {filteredStudents.length}
              </h2>

            </div>

            <Users
              className="text-cyan-400"
              size={34}
            />

          </div>

          <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 flex justify-between items-center">

            <div>

              <p className="text-slate-400 text-sm">
                Classes
              </p>

              <h2 className="text-4xl font-black mt-1">
                {uniqueClasses.length}
              </h2>

            </div>

            <GraduationCap
              className="text-purple-400"
              size={34}
            />

          </div>

        </div>

        {/* SUBJECTS */}

        <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 mb-5">

          <h2 className="text-2xl font-black mb-4">
            Your Subjects
          </h2>

          {subjects.length === 0 ? (

            <p className="text-slate-400">
              No subjects assigned yet.
            </p>

          ) : (

            <div className="grid grid-cols-2 gap-4">

              {subjects.map((subject) => (

                <div
                  key={subject.id}
                  className="bg-slate-900 border border-slate-700 rounded-2xl p-4"
                >

                  <h3 className="font-bold text-lg">
                    {subject.subject_name}
                  </h3>

                  <p className="text-slate-400 text-sm mt-1">
                    Class {subject.class}
                  </p>

                </div>

              ))}

            </div>

          )}

        </div>

        {/* FILTERS */}

        <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 mb-5">

          <h2 className="text-2xl font-black mb-4">
            Filter Students
          </h2>

          <div className="grid grid-cols-2 gap-4">

            {/* CLASS */}

            <select
              value={selectedClass}
              onChange={(e) =>
                setSelectedClass(e.target.value)
              }
              className="bg-slate-800 border border-slate-700 rounded-2xl p-3 outline-none"
            >

              <option value="">
                Select Class
              </option>

              {uniqueClasses.map((cls) => (

                <option key={cls} value={cls}>
                  Class {cls}
                </option>

              ))}

            </select>

            {/* SUBJECT */}

            <select
              value={selectedSubject}
              onChange={(e) =>
                setSelectedSubject(e.target.value)
              }
              className="bg-slate-800 border border-slate-700 rounded-2xl p-3 outline-none"
            >

              <option value="">
                Select Subject
              </option>

              {uniqueSubjects.map((sub) => (

                <option key={sub} value={sub}>
                  {sub}
                </option>

              ))}

            </select>

          </div>

        </div>

        {/* STUDENTS */}

        <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5">

          <h2 className="text-2xl font-black mb-4">
            Students
          </h2>

          {filteredStudents.length === 0 ? (

            <p className="text-slate-400">
              No students found.
            </p>

          ) : (

            <div className="space-y-4">

              {filteredStudents.map((student) => (

                <div
                  key={student.id}
                  className="bg-slate-900 border border-slate-700 rounded-2xl p-4 flex justify-between items-center"
                >

                  <div>

                    <h3 className="font-bold text-lg">
                      {student.name}
                    </h3>

                    <p className="text-slate-400 text-sm">
                      Class {student.class}
                    </p>

                  </div>

<Link
  href={`/dashboard/attendance?class=${student.class}`}
>
  <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-sm font-semibold transition">

    Mark Attendance

  </button>
</Link>


                </div>

              ))}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}