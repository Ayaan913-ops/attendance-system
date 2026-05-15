"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";
import Link from "next/link";

type Student = {
  id: string;
  name: string;
  email: string;
  class: string;
};

type Subject = {
  id: string;
  subject_name: string;
  class: string;
};

export default function AttendancePage() {

  const supabase = createClient();

  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [attendance, setAttendance] = useState<{
    [key: string]: string;
  }>({});

  const [teacherName, setTeacherName] = useState("");

  // =========================
  // LOAD DATA
  // =========================

  async function loadData() {

    const teacher =
      localStorage.getItem("teacherName");

    if (!teacher) {
      window.location.href = "/";
      return;
    }

    setTeacherName(teacher);

    // LOAD SUBJECTS

    const { data: subjectData } =
      await supabase
        .from("subjects")
        .select("*")
        .eq("teacher_name", teacher);

    setSubjects(subjectData || []);

    // LOAD STUDENTS

    const { data: studentData } =
      await supabase
        .from("students")
        .select("*");

    setStudents(studentData || []);
  }

useEffect(() => {

  async function init() {
    await loadData();
  }

  init();

}, []);

  // =========================
  // FILTER STUDENTS
  // =========================

  const filteredStudents = students.filter(
    (student) => {

      if (!selectedClass) return false;

      return (
        student.class === selectedClass
      );
    }
  );

  // =========================
  // MARK ATTENDANCE
  // =========================

  function markAttendance(
    studentId: string,
    status: string
  ) {

    setAttendance((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  }

  // =========================
  // SAVE ATTENDANCE
  // =========================

  async function saveAttendance() {

    if (!selectedClass || !selectedSubject) {
      alert(
        "Please select class and subject"
      );
      return;
    }

    for (const student of filteredStudents) {

      const status =
        attendance[student.id];

      if (!status) continue;

      // CHECK DUPLICATE

      const today =
        new Date()
          .toISOString()
          .split("T")[0];

      const { data: existing } =
        await supabase
          .from("attendance")
          .select("*")
          .eq("student_id", student.id)
          .eq("subject_name", selectedSubject)
          .eq("attendance_date", today);

      if (existing && existing.length > 0) {
        continue;
      }

      // INSERT

      await supabase
        .from("attendance")
        .insert({
          student_id: student.id,

          student_name: student.name,

          student_email: student.email,

          class: student.class,

          subject_name: selectedSubject,

          teacher_name: teacherName,

          status: status,

          attendance_date: today,
        });
    }

    alert(
      "Attendance Saved Successfully!"
    );
  }

  // =========================
  // UNIQUE CLASSES
  // =========================

  const uniqueClasses = [
    ...new Set(
      subjects.map((s) => s.class)
    ),
  ];

  // =========================
  // SUBJECT FILTER
  // =========================

  const filteredSubjects =
    subjects.filter(
      (s) =>
        s.class === selectedClass
    );

  return (
    <div className="min-h-screen bg-[#020617] text-white flex">

      {/* SIDEBAR */}

      <div className="w-[240px] bg-[#081028] p-5 border-r border-slate-800">

        <h1 className="text-3xl font-black tracking-tight">
          NAS
          <br />
          ATTENDS
        </h1>

        <div className="mt-10 space-y-3">

          <Link href="/dashboard">
            <button className="w-full text-left p-3 rounded-xl hover:bg-slate-800 transition">
              Dashboard
            </button>
          </Link>

          <Link href="/dashboard/attendance">
            <button className="w-full text-left p-3 rounded-xl bg-blue-600">
              Attendance
            </button>
          </Link>

        </div>

      </div>

      {/* MAIN */}

      <div className="flex-1 p-6">

        {/* TOPBAR */}

        <div className="flex justify-between items-center mb-8">

          <div>

            <h1 className="text-3xl font-black tracking-tight">
              Mark Attendance
            </h1>

            <p className="text-slate-400 mt-1">
              Welcome back, {teacherName} ✨
            </p>

          </div>

          <button
            onClick={saveAttendance}
            className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-xl font-semibold"
          >
            Save Attendance
          </button>

        </div>

        {/* FILTERS */}

        <div className="bg-[#081028] border border-slate-800 rounded-3xl p-5 mb-8">

          <h2 className="text-2xl font-bold mb-5">
            Select Class & Subject
          </h2>

          <div className="grid md:grid-cols-2 gap-4">

            {/* CLASS */}

            <select
              value={selectedClass}
              onChange={(e) =>
                setSelectedClass(
                  e.target.value
                )
              }
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 outline-none"
            >

              <option value="">
                Select Class
              </option>

              {uniqueClasses.map((cls) => (

                <option
                  key={String(cls)}
                  value={String(cls)}
                >
                  Class {String(cls)}
                </option>

              ))}

            </select>

            {/* SUBJECT */}

            <select
              value={selectedSubject}
              onChange={(e) =>
                setSelectedSubject(
                  e.target.value
                )
              }
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 outline-none"
            >

              <option value="">
                Select Subject
              </option>

              {filteredSubjects.map((sub) => (

                <option
                  key={sub.id}
                  value={sub.subject_name}
                >
                  {sub.subject_name}
                </option>

              ))}

            </select>

          </div>

        </div>

        {/* STUDENTS */}

        <div className="space-y-4">

          {filteredStudents.map((student) => (

            <div
              key={student.id}
              className="bg-[#081028] border border-slate-800 p-5 rounded-2xl flex justify-between items-center"
            >

              {/* LEFT */}

              <div>

                <h2 className="text-xl font-bold">
                  {student.name}
                </h2>

                <p className="text-slate-400">
                  Class {student.class}
                </p>

              </div>

              {/* BUTTONS */}

              <div className="flex gap-3">

                <button
                  onClick={() =>
                    markAttendance(
                      student.id,
                      "Present"
                    )
                  }
                  className={`px-5 py-2 rounded-xl font-semibold transition ${
                    attendance[
                      student.id
                    ] === "Present"
                      ? "bg-green-600"
                      : "bg-slate-700"
                  }`}
                >
                  Present
                </button>

                <button
                  onClick={() =>
                    markAttendance(
                      student.id,
                      "Absent"
                    )
                  }
                  className={`px-5 py-2 rounded-xl font-semibold transition ${
                    attendance[
                      student.id
                    ] === "Absent"
                      ? "bg-red-600"
                      : "bg-slate-700"
                  }`}
                >
                  Absent
                </button>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}