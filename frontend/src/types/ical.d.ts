declare module "ical" {
  interface ICalEvent {
    type: string;
    uid?: string;
    summary?: string;
    description?: string;
    start?: Date | string;
    end?: Date | string;
    location?: string;
  }

  export function parseICS(content: string): Record<string, ICalEvent>;
}
