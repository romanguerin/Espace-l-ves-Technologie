import ical from "ical";
import type { ICalEvent } from "@/types";

/**
 * Parse le contenu brut d'un fichier ou flux iCal (.ics)
 * et retourne une liste d'événements avec leurs échéances.
 */
export function parseICalContent(icalContent: string): ICalEvent[] {
  const parsed = ical.parseICS(icalContent);
  const events: ICalEvent[] = [];

  for (const key of Object.keys(parsed)) {
    const item = parsed[key];
    if (!item || item.type !== "VEVENT" || !item.start) continue;

    const start =
      item.start instanceof Date ? item.start : new Date(item.start);
    const end =
      item.end instanceof Date
        ? item.end
        : item.end
          ? new Date(item.end)
          : undefined;

    events.push({
      uid: item.uid || key,
      title: item.summary || "Sans titre",
      description: item.description,
      start,
      end,
      location: item.location,
    });
  }

  return events.sort((a, b) => a.start.getTime() - b.start.getTime());
}

/**
 * Récupère et parse un calendrier iCal depuis une URL publique
 * (ex. lien Google Calendar « Secret address in iCal format »).
 */
export async function fetchAndParseICal(icalUrl: string): Promise<ICalEvent[]> {
  const response = await fetch(icalUrl, {
    headers: { Accept: "text/calendar" },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(
      `Impossible de récupérer le calendrier iCal (${response.status})`,
    );
  }

  const content = await response.text();
  return parseICalContent(content);
}

/**
 * Convertit les événements iCal en échéances pour une classe donnée.
 */
export function icalEventsToDeadlines(
  events: ICalEvent[],
  classId: string,
  schoolYear: string,
) {
  return events.map((event) => ({
    classId,
    title: event.title,
    description: event.description,
    dueDate: event.start.toISOString(),
    source: "ical" as const,
    icalUid: event.uid,
    schoolYear,
  }));
}
