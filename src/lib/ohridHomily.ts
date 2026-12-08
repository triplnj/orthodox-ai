/**
 * Daily Homily from St. Nikolai Velimirovic's Prologue of Ochrid.
 * English translation by Marcian Sakarya, OCHRID.COM, CC BY-SA 4.0.
 * https://ochrid.com/download
 *
 * Old Calendar entry is thirteen days behind the civil date for 1900–2099.
 * We use UTC to agree with the existing Today edition's UTC day boundary.
 */
const SOURCE = "https://raw.githubusercontent.com/ochrid-com/prologue-from-ochrid/main";
const DAY_MS = 86400000;

export type DailyHomily = {
  reflection: string[];
  title: string;
  paragraphs: string[];
  julianDate: string;
  sourceUrl: string;
};

function oldCalendarDate(date: Date): string | null {
  const year = date.getUTCFullYear();
  if (year < 1900 || year > 2099) return null;
  const old = new Date(Date.UTC(year, date.getUTCMonth(), date.getUTCDate()) - 13 * DAY_MS);
  const mm = String(old.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(old.getUTCDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}

function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|__/g, "")
    .replace(/\*|_/g, "")
    .replace(/<[^>]*>/g, "")
    .trim();
}

export async function dailyOhridHomilyFor(date: Date): Promise<DailyHomily | null> {
  const julianDate = oldCalendarDate(date);
  if (!julianDate) return null;
  const mm = julianDate.slice(0, 2);
  const sourceUrl = `https://github.com/ochrid-com/prologue-from-ochrid/blob/main/markdown/${mm}/${julianDate}.md`;
  try {
    const response = await fetch(`${SOURCE}/markdown/${mm}/${julianDate}.md`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const markdown = await response.text();
    const reflection = markdown.match(/^## Reflection\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m)?.[1]?.trim();
    const homily = markdown.match(/^## Homily\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m)?.[1]?.trim();
    if (!homily || !reflection) return null;
    const lines = homily.split(/\r?\n/);
    const heading = lines.find(line => line.startsWith("### "));
    const title = heading ? plainText(heading.replace(/^###\s*/, "")) : "Daily Homily";
    const body = lines.filter(line => !line.startsWith("### ")).join("\n");
    const paragraphs = body.split(/\n\s*\n/).map(plainText).filter(Boolean);
    if (!paragraphs.length) return null;
    const reflections = reflection.split(/\n\s*\n/).map(plainText).filter(Boolean);
    if (!reflections.length) return null;
    return { title, paragraphs, reflection: reflections, julianDate, sourceUrl };
  } catch {
    return null;
  }
}
