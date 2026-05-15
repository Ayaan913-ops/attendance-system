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

export default function StudentsPage() {
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentClass, setStudentClass] = useState("");

  const [students, setStudents] = useState<Student[]>([]);

  async function fetchStudents() {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error.message);
      return;
    }

    setStudents(data || []);
  }

 useEffect(() => {
  const loadStudents = async () => {
    await fetchStudents();
  };

  loadStudents();
}, []);

  async function handleAddStudent() {
    if (!name || !email || !studentClass) {
      alert("Please fill all fields");
      return;
    }

    const { error } = await supabase.from("students").insert({
      name,
      email,
      class: studentClass,
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Student Added Successfully!");

    setName("");
    setEmail("");
    setStudentClass("");

    fetchStudents();
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex">

      {/* SIDEBAR */}

      <div className="w-[250px] bg-slate-800 p-6">

        <h1 className="text-3xl font-bold mb-10">
          NAS ATTENDS
        </h1>

        <div className="space-y-4">

          <Link href="/admin-dashboard">
            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-lg transition">
              Dashboard
            </button>
          </Link>

          <Link href="/admin-dashboard/students">
            <button className="w-full text-left bg-blue-600 p-3 rounded-lg">
              Students
            </button>
          </Link>

        </div>

      </div>

      {/* MAIN CONTENT */}

      <div className="flex-1 p-8">

        <h1 className="text-4xl font-bold mb-8">
          Students Management
        </h1>

        {/* ADD STUDENT FORM */}

        <div className="bg-slate-800 p-6 rounded-2xl mb-8 max-w-2xl">

          <h2 className="text-2xl font-semibold mb-6">
            Add Student
          </h2>

          <input
            type="text"
            placeholder="Student Name"
            className="w-full p-3 mb-4 rounded-lg bg-slate-700 outline-none"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Student Email"
            className="w-full p-3 mb-4 rounded-lg bg-slate-700 outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="text"
            placeholder="Class / Batch"
            className="w-full p-3 mb-6 rounded-lg bg-slate-700 outline-none"
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
          />

          <button
            onClick={handleAddStudent}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold"
          >
            Add Student
          </button>

        </div>

        {/* STUDENTS LIST */}

        <div className="bg-slate-800 p-6 rounded-2xl">

          <h2 className="text-2xl font-semibold mb-6">
            All Students
          </h2>

          <div className="space-y-4">

            {students.map((student) => (
              <div
                key={student.id}
                className="bg-slate-700 p-4 rounded-xl flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-semibold">
                    {student.name}
                  </h3>

                  <p className="text-slate-300">
                    {student.email}
                  </p>
                </div>

                <div className="bg-blue-600 px-4 py-2 rounded-lg">
                  {student.class}
                </div>
              </div>
            ))}

          </div>

        </div>

      </div>

    </div>
  );
}