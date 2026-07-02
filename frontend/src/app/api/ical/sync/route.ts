import { NextRequest, NextResponse } from "next/server";
import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { getFirebaseDb, isDemoMode } from "@/lib/firebase";
import { fetchAndParseICal, icalEventsToDeadlines } from "@/lib/ical-parser";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { icalUrl, classId, schoolYear } = body;

    if (!icalUrl || !classId || !schoolYear) {
      return NextResponse.json(
        { error: "icalUrl, classId et schoolYear sont requis." },
        { status: 400 },
      );
    }

    const events = await fetchAndParseICal(icalUrl);
    const deadlines = icalEventsToDeadlines(events, classId, schoolYear);

    if (isDemoMode()) {
      return NextResponse.json({
        count: deadlines.length,
        message: "Mode démo : synchronisation simulée.",
        deadlines,
      });
    }

    const db = getFirebaseDb();
    if (!db) {
      return NextResponse.json(
        { error: "Firebase non configuré." },
        { status: 500 },
      );
    }

    let count = 0;
    for (const deadline of deadlines) {
      const existing = await getDocs(
        query(
          collection(db, "deadlines"),
          where("icalUid", "==", deadline.icalUid),
          where("classId", "==", classId),
        ),
      );

      const id =
        existing.empty
          ? `ical_${deadline.icalUid?.replace(/[^a-zA-Z0-9]/g, "_")}`
          : existing.docs[0].id;

      await setDoc(doc(db, "deadlines", id), deadline, { merge: true });
      count++;
    }

    await setDoc(
      doc(db, "settings", "global"),
      { icalUrl, lastIcalSync: new Date().toISOString() },
      { merge: true },
    );

    return NextResponse.json({ count, message: "Synchronisation terminée." });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur de synchronisation iCal.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
