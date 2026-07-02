import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, verifyTeacherToken } from "@/lib/firebase-admin";
import { isDemoMode } from "@/lib/firebase";
import { fetchAndParseICal, icalEventsToDeadlines } from "@/lib/ical-parser";

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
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

    const isTeacher = await verifyTeacherToken(authHeader);
    if (!isTeacher) {
      return NextResponse.json(
        { error: "Connexion professeur requise." },
        { status: 401 },
      );
    }

    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        { error: "Backend Firebase non configuré. Ajoutez FIREBASE_SERVICE_ACCOUNT_JSON sur Vercel." },
        { status: 500 },
      );
    }

    let count = 0;
    for (const deadline of deadlines) {
      const existing = await db
        .collection("deadlines")
        .where("icalUid", "==", deadline.icalUid)
        .where("classId", "==", classId)
        .limit(1)
        .get();

      const id = existing.empty
        ? `ical_${deadline.icalUid?.replace(/[^a-zA-Z0-9]/g, "_")}`
        : existing.docs[0].id;

      await db.collection("deadlines").doc(id).set(deadline, { merge: true });
      count++;
    }

    await db.collection("settings").doc("global").set(
      { icalUrl, lastIcalSync: new Date().toISOString() },
      { merge: true },
    );

    return NextResponse.json({ count, message: "Synchronisation terminée." });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur de synchronisation.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
