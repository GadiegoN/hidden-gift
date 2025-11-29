/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useParams, useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/auth-provider";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, arrayUnion, setDoc } from "firebase/firestore";

export default function GroupPage() {
  const { groupId } = useParams();
  const user = useContext(AuthContext);
  const router = useRouter();

  const [group, setGroup] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push("/");
      return;
    }

    async function load() {
      const ref = doc(db, "groups", groupId as string);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        setGroup(null);
        setLoading(false);
        return;
      }

      const data = snap.data();
      setGroup({ id: snap.id, ...data });

      setIsMember(data.members.includes(user?.uid));
      setLoading(false);
    }

    load();
  }, [user, router, groupId]);

  async function handleJoin() {
    const ref = doc(db, "groups", groupId as string);

    await updateDoc(ref, {
      members: arrayUnion(user?.uid),
    });

    setIsMember(true);
    setGroup((g: any) => ({
      ...g,
      members: [...g.members, user?.uid],
    }));
  }

  useEffect(() => {
    if (!group) return;

    async function loadMembers() {
      const users = await Promise.all(
        group.members.map(async (uid: string) => {
          const ref = doc(db, "users", uid);
          const snap = await getDoc(ref);

          return {
            uid,
            name: snap.data()?.name ?? "Usuário",
            photo: snap.data()?.photoURL ?? null,
          };
        })
      );

      setParticipants(users);
    }

    loadMembers();
  }, [group]);

  async function handleDraw() {
    if (!group) return;

    const members = group.members;

    if (members.length < 2) {
      alert("É necessário pelo menos 2 participantes.");
      return;
    }

    const shuffled = [...members].sort(() => Math.random() - 0.5);

    for (let i = 0; i < shuffled.length; i++) {
      const giver = shuffled[i];
      const receiver = shuffled[(i + 1) % shuffled.length];

      await setDoc(doc(db, "groups", group.id, "results", giver), {
        target: receiver,
      });
    }

    await updateDoc(doc(db, "groups", group.id), { drawDone: true });

    setGroup((g: any) => ({ ...g, drawDone: true }));

    alert("Sorteio realizado!");
  }

  if (loading) {
    return <p className="p-4">Carregando...</p>;
  }

  if (!group) {
    return <p className="p-4">Grupo não encontrado.</p>;
  }

  const isOwner = user?.uid === group.owner;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold">{group.name}</h1>

      <p className="text-gray-500 mt-1">Evento: {group.eventDate || "—"}</p>

      <p className="mt-2 text-sm text-gray-600">
        Dono do grupo: {group.owner === user?.uid ? "Você" : group.owner}
      </p>

      <div className="mt-6 p-4 bg-gray-100 rounded-lg border">
        <h2 className="text-lg font-semibold">Convite</h2>

        <p className="text-sm text-gray-600 mt-1">
          Compartilhe com seus amigos para eles entrarem no grupo.
        </p>

        <div className="mt-3">
          <span className="font-mono bg-white px-2 py-1 rounded border">
            {group.shortCode || group.id}
          </span>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={() => {
              navigator.clipboard.writeText(group.shortCode || group.id);
              alert("Código copiado!");
            }}
            className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded"
          >
            Copiar código
          </button>

          <button
            onClick={() => {
              const url = `${window.location.origin}/dashboard/join?code=${
                group.shortCode || group.id
              }`;
              navigator.clipboard.writeText(url);
              alert("Link copiado!");
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Copiar link
          </button>

          <button
            onClick={() => router.push(`/dashboard/groups/${group.id}/qrcode`)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
          >
            QR Code
          </button>
        </div>
      </div>

      {!isMember && (
        <button
          onClick={handleJoin}
          className="bg-blue-600 text-white px-4 py-2 rounded mt-6"
        >
          Entrar no grupo
        </button>
      )}

      <div className="mt-8">
        <h2 className="text-xl font-semibold">Participantes</h2>
        <ul className="mt-3 space-y-2">
          {participants.map((p) => (
            <li
              key={p.uid}
              className="bg-white p-3 rounded shadow border flex items-center gap-3"
            >
              {p.photo ? (
                <img
                  src={p.photo}
                  alt={p.name}
                  className="w-10 h-10 rounded-full border"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-300" />
              )}

              <span className="font-medium">{p.name}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8">
        {group.drawDone ? (
          <div className="bg-green-100 text-green-700 p-3 rounded">
            Sorteio concluído!
            <button
              onClick={() => router.push(`/dashboard/groups/${group.id}/me`)}
              className="block mt-2 underline text-sm"
            >
              Ver meu amigo secreto →
            </button>
          </div>
        ) : (
          <>
            {!isOwner && (
              <p className="text-yellow-600 mt-4">
                Aguardando o dono realizar o sorteio.
              </p>
            )}

            {isOwner && (
              <button
                onClick={handleDraw}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded mt-6"
              >
                Realizar sorteio
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
