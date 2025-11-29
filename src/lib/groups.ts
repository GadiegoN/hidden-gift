/* eslint-disable @typescript-eslint/no-explicit-any */
import { db } from "./firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

export async function getUserGroups(userId: string) {
  const qOwner = query(collection(db, "groups"), where("owner", "==", userId));

  const qMember = query(
    collection(db, "groups"),
    where("members", "array-contains", userId)
  );

  const [ownerSnap, memberSnap] = await Promise.all([
    getDocs(qOwner),
    getDocs(qMember),
  ]);

  const ownerGroups = ownerSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const memberGroups = memberSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

  const merged: Record<string, any> = {};

  [...ownerGroups, ...memberGroups].forEach((g) => {
    merged[g.id] = g;
  });

  return Object.values(merged);
}
