/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
"use client";

import { useParams, useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/auth-provider";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function MySecretFriendPage() {
  const { groupId } = useParams();
  const user = useContext(AuthContext);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [friend, setFriend] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push("/");
      return;
    }

    async function load() {
      if (!groupId) {
        setError("ID do grupo inválido.");
        setLoading(false);
        return;
      }

      try {
        const resultRef = doc(
          db,
          "groups",
          String(groupId),
          "results",
          String(user?.uid)
        );

        const resultSnap = await getDoc(resultRef);

        if (!resultSnap.exists()) {
          setError("O sorteio ainda não foi realizado.");
          setLoading(false);
          return;
        }

        const { target } = resultSnap.data() as { target: string };

        const userRef = doc(db, "users", target);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          setError("Erro: usuário sorteado não encontrado.");
          setLoading(false);
          return;
        }

        setFriend({
          uid: target,
          name: userSnap.data().name,
          photoURL: userSnap.data().photoURL,
        });
      } catch (err) {
        console.error(err);
        setError("Erro ao carregar seu amigo secreto.");
      }

      setLoading(false);
    }

    load();
  }, [groupId, user, router]);

  if (loading) return <p className="p-6">Carregando...</p>;
  if (error) return <p className="p-6 text-red-600">{error}</p>;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Seu amigo secreto 🎁</h1>

      <p className="text-gray-600 mt-2">
        Aqui está o participante que você tirou no sorteio.
      </p>

      <div className="mt-8 bg-white rounded-lg shadow p-6 flex items-center gap-4 border">
        {friend?.photoURL ? (
          <img
            src={friend.photoURL}
            alt={friend.name}
            className="w-20 h-20 rounded-full border"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-gray-300" />
        )}

        <div>
          <p className="text-xl font-semibold">{friend.name}</p>
          <p className="text-gray-500 text-sm mt-1">
            Ele(a) é a pessoa que você tirou!
          </p>
        </div>
      </div>

      <button
        onClick={() => router.push(`/dashboard/groups/${groupId}`)}
        className="mt-8 bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg"
      >
        Voltar ao grupo
      </button>
    </div>
  );
}
