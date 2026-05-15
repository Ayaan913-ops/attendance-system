"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";
import Link from "next/link";
import { Eye, Trash2 } from "lucide-react";

type Teacher = {
  id: string;
  name: string;
  email: string;
};

export default function TeachersPage() {

  const supabase = createClient();

  const [teachers, setTeachers] = useState<Teacher[]>([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  async function fetchTeachers() {

    const { data, error } = await supabase
      .from("teachers")
      .select("*");

    if (error) {
      console.log(error.message);
      return;
    }

    setTeachers((data as Teacher[]) || []);
  }

  useEffect(() => {

    const loadTeachers = async () => {
      await fetchTeachers();
    };

    loadTeachers();

  }, []);

  async function handleAddTeacher() {

    if (!name || !email) {
      alert("Please fill all fields");
      return;
    }

    const { error } = await supabase
      .from("teachers")
      .insert({
        name,
        email,
      });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Teacher Added Successfully!");

    setName("");
    setEmail("");

    fetchTeachers();
  }

  async function handleDeleteTeacher(id: string) {

    const confirmDelete = confirm(
      "Are you sure you want to delete this teacher?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("teachers")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Teacher Deleted Successfully!");

    fetchTeachers();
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
            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-lg transition">
              Students
            </button>
          </Link>

          <Link href="/admin-dashboard/teachers">
            <button className="w-full text-left bg-blue-600 p-3 rounded-lg">
              Teachers
            </button>
          </Link>

          <Link href="/admin-dashboard/subjects">
            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-lg transition">
              Subjects
            </button>
          </Link>

          <Link href="/admin-dashboard/assign-subjects">
            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-lg transition">
              Assign Subjects
            </button>
          </Link>

        </div>

      </div>

      {/* MAIN CONTENT */}

      <div className="flex-1 p-8">

        <h1 className="text-4xl font-bold mb-8">
          Teachers Management
        </h1>

        {/* ADD TEACHER FORM */}

        <div className="bg-slate-800 p-6 rounded-2xl mb-8">

          <h2 className="text-2xl font-bold mb-6">
            Add Teacher
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <input
              type="text"
              placeholder="Teacher Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-slate-700 p-3 rounded-lg outline-none"
            />

            <input
              type="email"
              placeholder="Teacher Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-slate-700 p-3 rounded-lg outline-none"
            />

          </div>

          <button
            onClick={handleAddTeacher}
            className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg mt-6"
          >
            Add Teacher
          </button>

        </div>

        {/* TEACHERS LIST */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {teachers.map((teacher) => (

            <div
              key={teacher.id}
              className="bg-slate-800 p-6 rounded-2xl"
            >

              <h2 className="text-2xl font-bold mb-2">
                {teacher.name}
              </h2>

              <p className="text-slate-400 mb-6">
                {teacher.email}
              </p>

              {/* ACTION BUTTONS */}

              <div className="flex gap-4 flex-wrap">

                <Link href={`/admin-dashboard/teachers/${teacher.id}`}>
                  <button
                    className="bg-blue-600 hover:bg-blue-700 p-3 rounded-lg"
                  >
                    <Eye size={20} />
                  </button>
                </Link>

                <button
                  onClick={() =>
                    handleDeleteTeacher(teacher.id)
                  }
                  className="bg-red-600 hover:bg-red-700 p-3 rounded-lg"
                >
                  <Trash2 size={20} />
                </button>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}