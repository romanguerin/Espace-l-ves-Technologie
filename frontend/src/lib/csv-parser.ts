import Papa from "papaparse";
import type { Student } from "@/types";

export interface ParsedStudentRow {
  firstName: string;
  lastName: string;
  email?: string;
}

/**
 * Parse un fichier CSV d'élèves.
 * Colonnes attendues : prenom, nom (email optionnel)
 * Variantes acceptées : firstName/lastName, Prénom/Nom
 */
export function parseStudentsCsv(csvContent: string): ParsedStudentRow[] {
  const result = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  if (result.errors.length > 0) {
    const message = result.errors.map((e) => e.message).join(", ");
    throw new Error(`Erreur de lecture CSV : ${message}`);
  }

  return result.data
    .map((row) => ({
      firstName:
        row.prenom || row.prénom || row.firstname || row["first name"] || "",
      lastName: row.nom || row.lastname || row["last name"] || "",
      email: row.email || row.courriel || undefined,
    }))
    .filter((row) => row.firstName && row.lastName);
}

export function studentsToCsv(students: Student[]): string {
  const rows = students.map((s) => ({
    prenom: s.firstName,
    nom: s.lastName,
    email: s.email || "",
  }));
  return Papa.unparse(rows);
}
