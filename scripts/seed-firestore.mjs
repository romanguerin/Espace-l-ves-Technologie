#!/usr/bin/env node
/**
 * Initialise Firebase avec une classe et des élèves d'exemple.
 *
 * Prérequis :
 *   export FIREBASE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'
 *
 * Usage :
 *   node scripts/seed-firestore.mjs
 */

import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const __dirname = dirname(fileURLToPath(import.meta.url));

const CLASS_CODE = "TECHNO-5A-2026";
const CLASS_NAME = "Technologie 5ème A";
const SCHOOL_YEAR = "2025-2026";

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    console.error(
      "❌ Variable FIREBASE_SERVICE_ACCOUNT_JSON manquante.\n" +
        "   Téléchargez la clé depuis Firebase Console → Paramètres → Comptes de service → Générer une nouvelle clé privée",
    );
    process.exit(1);
  }
  return JSON.parse(raw);
}

function parseCsv(content) {
  const lines = content.trim().split("\n");
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const prenomIdx = headers.indexOf("prenom");
  const nomIdx = headers.indexOf("nom");
  const emailIdx = headers.indexOf("email");

  return lines.slice(1).map((line) => {
    const cols = line.split(",");
    return {
      firstName: cols[prenomIdx]?.trim(),
      lastName: cols[nomIdx]?.trim(),
      email: emailIdx >= 0 ? cols[emailIdx]?.trim() || null : null,
    };
  }).filter((s) => s.firstName && s.lastName);
}

async function main() {
  const serviceAccount = loadServiceAccount();

  if (getApps().length === 0) {
    initializeApp({ credential: cert(serviceAccount) });
  }

  const db = getFirestore();
  const now = new Date().toISOString();

  console.log("📦 Création de la classe…");
  const classRef = db.collection("classes").doc();
  await classRef.set({
    code: CLASS_CODE,
    name: CLASS_NAME,
    schoolYear: SCHOOL_YEAR,
    createdAt: now,
  });
  const classId = classRef.id;
  console.log(`   ✓ Classe créée : ${CLASS_NAME} (code : ${CLASS_CODE})`);

  const csvPath = join(__dirname, "../sample-data/eleves-exemple.csv");
  const students = parseCsv(readFileSync(csvPath, "utf-8"));
  console.log(`👥 Import de ${students.length} élèves…`);

  for (const student of students) {
    const id = `${classId}_${student.lastName}_${student.firstName}`
      .toLowerCase()
      .replace(/\s+/g, "-")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    await db.collection("students").doc(id).set({
      classId,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
    });
  }
  console.log("   ✓ Élèves importés");

  console.log("\n📚 Ajout de cours et échéances d'exemple…");
  const inThreeDays = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
  const inSevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  await db.collection("courses").doc("cours-intro").set({
    classId,
    title: "Introduction à la programmation",
    description: "Découverte des algorithmes et premiers pas avec Scratch.",
    unlockDate: yesterday,
    locked: false,
    schoolYear: SCHOOL_YEAR,
    resources: [],
  });

  await db.collection("deadlines").doc("echeance-scratch").set({
    classId,
    title: "Rendu – Exercices Scratch",
    description: "Exporter votre projet Scratch (.sb3)",
    dueDate: inThreeDays,
    source: "manual",
    schoolYear: SCHOOL_YEAR,
  });

  await db.collection("deadlines").doc("echeance-fiche").set({
    classId,
    title: "Rendu – Fiche technique",
    description: "Document PDF d'une page maximum",
    dueDate: inSevenDays,
    source: "manual",
    schoolYear: SCHOOL_YEAR,
  });
  console.log("   ✓ Cours et échéances ajoutés");

  console.log("\n✅ Initialisation terminée !\n");
  console.log("   Code classe élèves :", CLASS_CODE);
  console.log("   Identifiant classe :", classId);
  console.log("\n   Prochaine étape : créez un compte professeur dans Firebase Auth");
  console.log("   (Authentication → E-mail/Mot de passe → Ajouter un utilisateur)");
}

main().catch((err) => {
  console.error("❌ Erreur :", err.message);
  process.exit(1);
});
