"use client";

import { useState, useContext, useEffect } from "react";
import { AuthContext } from "@/context/auth-provider";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function CreateGroupPage() {
  const user = useContext(AuthContext);
  const router = useRouter();

  const [name, setName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) router.push("/");
  }, [user, router]);

  if (!user) return null;

  function generateShortCode(length = 6) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < length; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  async function handleCreateGroup() {
    if (!name.trim()) return;

    setLoading(true);

    try {
      const docRef = await addDoc(collection(db, "groups"), {
        name,
        eventDate: eventDate || null,
        owner: user?.uid,
        members: [user?.uid],
        createdAt: serverTimestamp(),
        drawDone: false,
        shortCode: generateShortCode(),
      });

      router.push(`/dashboard/groups/${docRef.id}`);
    } catch (error) {
      console.error("Erro ao criar grupo:", error);
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Criar novo grupo</h1>
      <p className="text-gray-600 mt-1">
        Preencha as informações para criar um grupo de Amigo Secreto.
      </p>

      <div className="mt-6">
        <label className="block text-gray-700 font-medium">Nome do grupo</label>
        <input
          type="text"
          placeholder="Ex: Natal da Família"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="mt-4">
        <label className="block text-gray-700 font-medium">
          Data do evento (opcional)
        </label>
        <input
          type="date"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          className="mt-2 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        onClick={handleCreateGroup}
        disabled={loading}
        className="w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium shadow disabled:bg-gray-400"
      >
        {loading ? "Criando..." : "Criar grupo"}
      </button>
    </div>
  );
}
