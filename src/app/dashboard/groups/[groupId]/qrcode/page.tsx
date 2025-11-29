/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useParams } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function QRCodePage() {
  const { groupId } = useParams();
  const [qr, setQr] = useState<string>("");

  useEffect(() => {
    async function load() {
      const snap = await getDoc(doc(db, "groups", groupId as string));
      if (!snap.exists()) return;

      const code = snap.data().shortCode || groupId;
      const url = `${window.location.origin}/dashboard/join?code=${code}`;

      const dataUrl = await QRCode.toDataURL(url);
      setQr(dataUrl);
    }

    load();
  }, [groupId]);

  return (
    <div className="p-6 flex flex-col items-center">
      <h1 className="text-2xl font-bold">QR Code do Grupo</h1>
      <p className="text-gray-600 mt-2 mb-6">
        Mostre este QR para alguém entrar.
      </p>

      {qr ? (
        <img src={qr} alt="QR Code" className="w-64 h-64" />
      ) : (
        <p>Gerando QR...</p>
      )}
    </div>
  );
}
