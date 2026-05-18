"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";

type Student = {
  id: string;
  name: string;
  class: string;
};

type Subject = {
  id: string;
  subject_name: string;
  class: string;
};

type AssignedSubject = {
  id: string;

  student_name: string;
  student_class: string;

  subject_name: string;
};
export default function AssignSubjectsPage() {

  const supabase = createClient();

  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignedSubjects, setAssignedSubjects] = useState<AssignedSubject[]>([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [filterClass, setFilterClass] = useState("");
  const [filterStudent, setFilterStudent] = useState("");

  // =========================
  // FETCH STUDENTS
  // =========================

  async function fetchStudents() {

    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("name");

    if (error) {
      console.log(error);
      return;
    }

    setStudents(data || []);
  }

  // =========================
  // FETCH SUBJECTS
  // =========================

  async function fetchSubjects() {

    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .order("subject_name");

    if (error) {
      console.log(error);
      return;
    }

    setSubjects(data || []);
  }

  // =========================
  // FETCH ASSIGNED SUBJECTS
  // =========================

async function fetchAssignedSubjects() {

  const { data: assignments, error } = await supabase
    .from("student_subjects")
    .select("*");

  if (error) {
    console.log(error);
    return;
  }

  const finalData = [];

  for (const item of assignments || []) {

    // FETCH STUDENT

    const { data: student } = await supabase
      .from("students")
      .select("name, class")
      .eq("id", item.student_id)
      .single();

    // FETCH SUBJECT

    const { data: subject } = await supabase
      .from("subjects")
      .select("subject_name")
      .eq("id", item.subject_id)
      .single();

  finalData.push({
  id: item.id,

  student_name: student?.name || "Unknown",
  student_class: student?.class || "No Class",

  subject_name: subject?.subject_name || "No Subject",
});

  }

  setAssignedSubjects(finalData as any);
}

  // =========================
  // LOAD EVERYTHING
  // =========================

  useEffect(() => {

    async function loadData() {
      await fetchStudents();
      await fetchSubjects();
      await fetchAssignedSubjects();
    }

    loadData();

  }, []);

  // =========================
  // ASSIGN SUBJECT
  // =========================

  async function assignSubject() {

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

  // =========================
  // DELETE SUBJECT
  // =========================

  async function deleteAssignment(id: string) {

    const confirmDelete = confirm(
      "Delete this subject assignment?"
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

  // =========================
  // FILTERED STUDENTS
  // =========================

  const filteredStudents = selectedClass
    ? students.filter(
        (student) => student.class === selectedClass
      )
    : students;

  // =========================
  // FILTERED ASSIGNMENTS
  // =========================

  const filteredAssignments = assignedSubjects.filter(
    (item) => {

   const classMatch = filterClass
  ? item.student_class === filterClass
  : true;

   const studentMatch = filterStudent
  ? item.student_name === filterStudent
  : true;

      return classMatch && studentMatch;
    }
  );

  return (
    <div className="min-h-screen bg-[#020617] text-white flex">

      {/* SIDEBAR */}

      <div className="w-[220px] bg-[#081028] border-r border-slate-800 p-5">

        <h1 className="text-4xl font-extrabold leading-tight mb-10">
          NAS
          <br />
          ATTENDS
        </h1>

        <div className="space-y-3">

          <button className="w-full text-left p-3 rounded-2xl hover:bg-slate-800 transition">
            Dashboard
          </button>

          <button className="w-full text-left p-3 rounded-2xl hover:bg-slate-800 transition">
            Students
          </button>

          <button className="w-full text-left p-3 rounded-2xl hover:bg-slate-800 transition">
            Teachers
          </button>

          <button className="w-full text-left p-3 rounded-2xl hover:bg-slate-800 transition">
            Subjects
          </button>

          <button className="w-full text-left bg-blue-600 p-3 rounded-2xl">
            Assign Subjects
          </button>

        </div>

      </div>

      {/* MAIN */}

      <div className="flex-1 p-8">

        <h1 className="text-5xl font-extrabold mb-8">
          Assign Subjects
        </h1>

        {/* FILTER BY CLASS */}

        <div className="bg-[#1e293b] rounded-3xl p-6 mb-6">

          <h2 className="text-3xl font-bold mb-4">
            Filter By Class
          </h2>

          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full bg-[#334155] p-4 rounded-2xl outline-none"
          >

            <option value="">All Classes</option>

            <option value="6">Class 6</option>
            <option value="7">Class 7</option>
            <option value="8">Class 8</option>
            <option value="9">Class 9</option>
            <option value="10">Class 10</option>

          </select>

        </div>

        {/* ASSIGN SUBJECT */}

        <div className="bg-[#1e293b] rounded-3xl p-6 mb-6">

          <h2 className="text-3xl font-bold mb-5">
            Assign Subject To Student
          </h2>

          <div className="grid md:grid-cols-2 gap-4">

            {/* STUDENT */}

            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="bg-[#334155] p-4 rounded-2xl outline-none"
            >

              <option value="">Select Student</option>

              {filteredStudents.map((student) => (

                <option
                  key={student.id}
                  value={student.id}
                >
                  {student.name} - Class {student.class}
                </option>

              ))}

            </select>

            {/* SUBJECT */}

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-[#334155] p-4 rounded-2xl outline-none"
            >

              <option value="">Select Subject</option>

              {subjects
                .filter((subject) =>
                  selectedClass
                    ? subject.class === selectedClass
                    : true
                )
                .map((subject) => (

<option
  key={subject.id}
  value={subject.id}
>
  {subject.subject_name} - Class {subject.class}
</option>

                ))}

            </select>

          </div>

          <button
            onClick={assignSubject}
            className="mt-5 bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-2xl font-semibold transition"
          >
            Assign Subject
          </button>

        </div>

        {/* ASSIGNED SUBJECTS */}

        <div className="bg-[#1e293b] rounded-3xl p-6">

          <div className="flex justify-between items-center mb-6">

            <h2 className="text-3xl font-bold">
              Assigned Subjects
            </h2>

            <div className="flex gap-3">

              {/* FILTER CLASS */}

              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="bg-[#334155] px-4 py-3 rounded-2xl"
              >

                <option value="">All Classes</option>

                <option value="6">Class 6</option>
                <option value="7">Class 7</option>
                <option value="8">Class 8</option>
                <option value="9">Class 9</option>
                <option value="10">Class 10</option>

              </select>

              {/* FILTER STUDENT */}

              <select
                value={filterStudent}
                onChange={(e) => setFilterStudent(e.target.value)}
                className="bg-[#334155] px-4 py-3 rounded-2xl"
              >

                <option value="">All Students</option>

                {students
                  .filter((student) =>
                    filterClass
                      ? student.class === filterClass
                      : true
                  )
                  .map((student) => (

                    <option
                      key={student.id}
                      value={student.name}
                    >
                      {student.name}
                    </option>

                  ))}

              </select>

            </div>

          </div>

          {/* LIST */}

          <div className="space-y-4">

            {filteredAssignments.length > 0 ? (

              filteredAssignments.map((item) => (

                <div
                  key={item.id}
                  className="bg-[#334155] rounded-2xl p-5 flex justify-between items-center"
                >

                  <div>

<h3 className="text-2xl font-bold">
  {item.subject_name}
</h3>

<p className="text-slate-300 mt-1">
  {item.student_name}
  {" — "}
  Class {item.student_class}
</p>

                  </div>

                  <button
                    onClick={() =>
                      deleteAssignment(item.id)
                    }
                    className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-xl font-semibold transition"
                  >
                    Delete
                  </button>

                </div>

              ))

            ) : (

              <div className="bg-[#334155] rounded-2xl p-8 text-center text-slate-300">
                No assigned subjects found.
              </div>

            )}

          </div>

        </div>

      </div>

    </div>
  );
}