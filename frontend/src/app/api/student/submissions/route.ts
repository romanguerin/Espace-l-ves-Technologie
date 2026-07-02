import { NextRequest, NextResponse } from "next/server";
import { getAdminDb, verifyStudentInClass } from "@/lib/firebase-admin";
import { isDemoMode } from "@/lib/firebase";

export async function GET(request: NextRequest) {
  if (isDemoMode()) {
    return NextResponse.json(
      { error: "Non disponible en mode démo." },
      { status: 400 },
    );
  }

  const studentId = request.nextUrl.searchParams.get("studentId");
  const classCode = request.nextUrl.searchParams.get("classCode");

  if (!studentId || !classCode) {
    return NextResponse.json(
      { error: "studentId et classCode sont requis." },
      { status: 400 },
    );
  }

  const verified = await verifyStudentInClass(classCode, studentId);
  if (!verified) {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json(
      { error: "Backend Firebase non configuré." },
      { status: 500 },
    );
  }

  const snapshot = await db
    .collection("submissions")
    .where("studentIds", "array-contains", studentId)
    .orderBy("submittedAt", "desc")
    .get();

  const submissions = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return NextResponse.json(submissions);
}
