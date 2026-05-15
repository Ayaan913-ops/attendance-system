"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";
import Link from "next/link";

type Student = {
  id: string;
  name: string;
};

type Subject = {
  id: string;
  subject_name: string;
  class: string;
};

type AssignedSubject = {
  id: string;

  students: {
    name: string;
  }[];

  subjects: {
    subject_name: string;
    class: string;
  }[];
};

export default function AssignSubjectsPage() {

  const supabase = createClient();

  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [assignedSubjects, setAssignedSubjects] = useState<
    AssignedSubject[]
  >([]);

  async function fetchStudents() {

    const { data } = await supabase
      .from("students")
      .select("*");

    setStudents((data as Student[]) || []);
  }

  async function fetchSubjects() {

    const { data } = await supabase
      .from("subjects")
      .select("*");

    setSubjects((data as Subject[]) || []);
  }

  async function fetchAssignedSubjects() {

    const { data } = await supabase
      .from("student_subjects")
      .select(`
        id,
        students(name),
        subjects(subject_name, class)
      `);

    setAssignedSubjects(
      (data as AssignedSubject[]) || []
    );
  }

  useEffect(() => {

    const loadData = async () => {

      await fetchStudents();

      await fetchSubjects();

      await fetchAssignedSubjects();
    };

    loadData();

  }, []);

  async function handleAssignSubject() {

    if (!selectedStudent || !selectedSubject) {
      alert("Please select student and subject");
      return;
    }

    const { error } = await supabase
      .from("student_subjects")
      .insert({
        student_id: selectedStudent,
        subject_id: selectedSubject,
      });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Subject Assigned Successfully!");

    setSelectedStudent("");
    setSelectedSubject("");

    fetchAssignedSubjects();
  }

  async function handleDeleteAssignment(id: string) {

    const confirmDelete = confirm(
      "Remove assigned subject?"
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("student_subjects")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    fetchAssignedSubjects();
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
            <button className="w-full text-left hover:bg-slate-700 p-3 rounded-lg transition">
              Subjects
            </button>
          </Link>

          <Link href="/admin-dashboard/assign-subjects">
            <button className="w-full text-left bg-blue-600 p-3 rounded-lg">
              Assign Subjects
            </button>
          </Link>

        </div>

      </div>

      {/* MAIN CONTENT */}

      <div className="flex-1 p-8">

        <h1 className="text-4xl font-bold mb-8">
          Assign Subjects
        </h1>

        {/* ASSIGN FORM */}

        <div className="bg-slate-800 p-6 rounded-2xl mb-8">

          <h2 className="text-2xl font-bold mb-6">
            Assign Subject To Student
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* STUDENT SELECT */}

            <select
              value={selectedStudent}
              onChange={(e) =>
                setSelectedStudent(e.target.value)
              }
              className="bg-slate-700 p-3 rounded-lg outline-none"
            >

              <option value="">
                Select Student
              </option>

              {students.map((student) => (

                <option
                  key={student.id}
                  value={student.id}
                >
                  {student.name}
                </option>

              ))}

            </select>

            {/* SUBJECT SELECT */}

            <select
              value={selectedSubject}
              onChange={(e) =>
                setSelectedSubject(e.target.value)
              }
              className="bg-slate-700 p-3 rounded-lg outline-none"
            >

              <option value="">
                Select Subject
              </option>

              {subjects.map((subject) => (

                <option
                  key={subject.id}
                  value={subject.id}
                >
                  {subject.subject_name} - {subject.class}
                </option>

              ))}

            </select>

          </div>

          <button
            onClick={handleAssignSubject}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg mt-6"
          >
            Assign Subject
          </button>

        </div>

        {/* ASSIGNED SUBJECTS */}

        <div className="bg-slate-800 p-6 rounded-2xl">

          <h2 className="text-2xl font-bold mb-6">
            Assigned Subjects
          </h2>

          <div className="space-y-4">

            {assignedSubjects.map((item) => (

              <div
                key={item.id}
                className="bg-slate-700 p-4 rounded-xl flex justify-between items-center"
              >

                <div>

                  <h3 className="text-xl font-semibold">
                    {item.students?.[0]?.name}
                  </h3>

                  <p className="text-slate-400">
                    {item.subjects?.[0]?.subject_name}
                  </p>

                  <p className="text-slate-500 text-sm">
                    {item.subjects?.[0]?.class}
                  </p>

                </div>

                <button
                  onClick={() =>
                    handleDeleteAssignment(item.id)
                  }
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
                >
                  Remove
                </button>

              </div>

            ))}

          </div>

        </div>

      </div>

    </div>
  );
}