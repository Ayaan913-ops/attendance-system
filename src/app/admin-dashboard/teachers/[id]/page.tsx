"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/client";
import { useParams } from "next/navigation";
import Link from "next/link";

type Teacher = {
  id: string;
  name: string;
  email: string;
};

export default function TeacherDetailsPage() {

  const supabase = createClient();
  const params = useParams();

  const [teacher, setTeacher] = useState<Teacher | null>(null);

  async function fetchTeacher() {

    const { data, error } = await supabase
      .from("teachers")
      .select("*")
      .eq("id", params.id)
      .single();

    if (error) {
      console.log(error.message);
      return;
    }

    setTeacher(data);
  }

  useEffect(() => {

    const loadTeacher = async () => {
      await fetchTeacher();
    };

    loadTeacher();

  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">

      <Link href="/admin-dashboard/teachers">
        <button className="bg-slate-700 hover:bg-slate-600 px-5 py-2 rounded-lg mb-8">
          ← Back
        </button>
      </Link>

      <div className="bg-slate-800 p-8 rounded-2xl">

        <h1 className="text-4xl font-bold mb-4">
          {teacher?.name}
        </h1>

        <p className="text-slate-400 text-lg mb-8">
          {teacher?.email}
        </p>

        {/* SUBJECTS */}

        <div className="bg-slate-700 p-6 rounded-2xl mb-6">

          <h2 className="text-2xl font-bold mb-4">
            Subjects Teaching
          </h2>

          <p className="text-slate-400">
            Subjects will appear here later 😎
          </p>

        </div>

        {/* CLASSES */}

        <div className="bg-slate-700 p-6 rounded-2xl mb-6">

          <h2 className="text-2xl font-bold mb-4">
            Classes Teaching
          </h2>

          <p className="text-slate-400">
            Classes will appear here later 😎
          </p>

        </div>

        {/* STUDENTS */}

        <div className="bg-slate-700 p-6 rounded-2xl">

          <h2 className="text-2xl font-bold mb-4">
            Students Under Teacher
          </h2>

          <p className="text-slate-400">
            Students will appear here later 😎
          </p>

        </div>

      </div>

    </div>
  );
}