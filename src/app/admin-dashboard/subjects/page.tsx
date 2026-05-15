"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";
import Link from "next/link";
import { Trash2 } from "lucide-react";

type Subject = {
  id: string;
  subject_name: string;
  class: string;
  teacher_name: string;
};

type Teacher = {
  id: string;
  name: string;
};

export default function SubjectsPage() {

  const supabase = createClient();

  const [subjectName, setSubjectName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  async function fetchTeachers() {

    const { data, error } = await supabase
      .from("teachers")
      .select("*");

    if (error) {
      console.log(error.message);
      return;
    }

    setTeachers(data || []);
  }

  async function fetchSubjects() {

    const { data, error } = await supabase
      .from("subjects")
      .select(`
        id,
        subject_name,
        class,
        teacher_name
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error.message);
      return;
    }

    setSubjects((data as Subject[]) || []);
  }

  useEffect(() => {

    const loadData = async () => {
      await fetchTeachers();
      await fetchSubjects();
    };

    loadData();

  }, []);

  async function handleAddSubject() {

    if (!subjectName || !studentClass || !selectedTeacher) {
      alert("Please fill all fields");
      return;
    }

    const teacher = teachers.find(
      (t) => t.id === selectedTeacher
    );

    const { error } = await supabase
      .from("subjects")
      .insert({
        subject_name: subjectName,
        class: studentClass,
        teacher_id: selectedTeacher,
        teacher_name: teacher?.name,
      });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Subject Added Successfully!");

    setSubjectName("");
    setStudentClass("");
    setSelectedTeacher("");

    fetchSubjects();
  }

  async function handleDeleteSubject(id: string) {

    const confirmDelete = confirm(
      "Are you sure you want to delete this subject?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("subjects")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Subject Deleted Successfully!");

    fetchSubjects();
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
            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-lg transition">
              Teachers
            </button>
          </Link>

          <Link href="/admin-dashboard/subjects">
            <button className="w-full text-left bg-blue-600 p-3 rounded-lg">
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
          Subjects Management
        </h1>

        {/* ADD SUBJECT */}

        <div className="bg-slate-800 p-6 rounded-2xl mb-8 max-w-2xl">

          <h2 className="text-2xl font-semibold mb-6">
            Add Subject
          </h2>

          <input
            type="text"
            placeholder="Subject Name"
            className="w-full p-3 mb-4 rounded-lg bg-slate-700 outline-none"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
          />

          <select
            className="w-full p-3 mb-4 rounded-lg bg-slate-700 outline-none"
            value={selectedTeacher}
            onChange={(e) => setSelectedTeacher(e.target.value)}
          >
            <option value="">
              Select Teacher
            </option>

            {teachers.map((teacher) => (
              <option
                key={teacher.id}
                value={teacher.id}
              >
                {teacher.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Class / Batch"
            className="w-full p-3 mb-6 rounded-lg bg-slate-700 outline-none"
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
          />

          <button
            onClick={handleAddSubject}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold"
          >
            Add Subject
          </button>

        </div>

        {/* SUBJECTS LIST */}

        <div className="bg-slate-800 p-6 rounded-2xl">

          <h2 className="text-2xl font-semibold mb-6">
            All Subjects
          </h2>

          <div className="space-y-4">

            {subjects.map((subject) => (

              <div
                key={subject.id}
                className="bg-slate-700 p-4 rounded-xl flex justify-between items-center"
              >

                <div>

                  <h3 className="text-xl font-semibold">
                    {subject.subject_name}
                  </h3>

                  <p className="text-slate-300">
                    Teacher: {subject.teacher_name}
                  </p>

                </div>

                <div className="flex items-center gap-3">

                  <div className="bg-blue-600 px-4 py-2 rounded-lg">
                    {subject.class}
                  </div>

                  <button
                    onClick={() =>
                      handleDeleteSubject(subject.id)
                    }
                    className="bg-red-600 hover:bg-red-700 p-2 rounded-lg transition"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>

    </div>
  );
}