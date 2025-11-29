"use client";

import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/auth-provider";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";

export default function JoinGroupPage() {
  const user = useContext(AuthContext);
  const router = useRouter();

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) router.push("/");
  }, [user, router]);

  if (!user) return null;

  async function findGroupByCode(code: string) {
    const q = query(collection(db, "groups"), where("shortCode", "==", code));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const docSnap = snap.docs[0];
      return { id: docSnap.id, data: docSnap.data() };
    }

    const byIdRef = doc(db, "groups", code);
    const byIdSnap = await getDoc(byIdRef);

    if (byIdSnap.exists()) {
      return { id: byIdSnap.id, data: byIdSnap.data() };
    }

    return null;
  }

  async function handleJoin() {
    if (!code.trim()) {
      setError("Digite um código válido.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const group = await findGroupByCode(code.trim());

      if (!group) {
        setError("Nenhum grupo encontrado com este código.");
        setLoading(false);
        return;
      }

      const groupId = group.id;
      const data = group.data;

      if (data.members?.includes(user?.uid)) {
        router.push(`/groups/${groupId}`);
        return;
      }

      await updateDoc(doc(db, "groups", groupId), {
        members: arrayUnion(user?.uid),
      });

      router.push(`/groups/${groupId}`);
    } catch (err) {
      console.error(err);
      setError("Erro ao entrar no grupo.");
    }

    setLoading(false);
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Entrar em um grupo</h1>
      <p className="text-gray-600 mt-2">
        Insira o código que você recebeu do administrador do grupo.
      </p>

      <div className="mt-6">
        <label className="block text-gray-700 font-medium">
          Código do grupo
        </label>
        <input
          type="text"
          placeholder="Ex: GH8K3L2"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="mt-2 w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}

      <button
        onClick={handleJoin}
        disabled={loading}
        className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg shadow disabled:bg-gray-400"
      >
        {loading ? "Entrando..." : "Entrar no grupo"}
      </button>

      <button
        onClick={() => router.push("/dashboard")}
        className="w-full mt-4 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg shadow text-center"
      >
        Cancelar
      </button>
    </div>
  );
}
