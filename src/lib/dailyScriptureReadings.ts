import * as cheerio from "cheerio";

/**
 * Scripture schedule: pravoslavno.rs/citanja/YYYY-MM-DD.
 * English passage: public-domain World English Bible via bible-api.com.
 * Do not reproduce or machine-translate the source's Serbian Bible text.
 * Reading schedule may vary by jurisdiction and local parish.\n * Day boundary uses UTC, matching the rest of OrthodoxAI Today.
 */
export type DailyReading = {
  label: string;
  reference: string;
  englishText: string | null;
};
export type DailyReadings = { sourceUrl: string; readings: DailyReading[]; date: string; teofanContext?: string; teofanSourceUrl?: string };

const BOOKS: { pattern: RegExp; name: string }[] = [
  { pattern: /(?:Прва|1\.)\s+Посланица[^\n]{0,75}Тимотеју/i, name: "1 Timothy" },
  { pattern: /(?:Друга|2\.)\s+Посланица[^\n]{0,75}Тимотеју/i, name: "2 Timothy" },
  { pattern: /(?:Прва|1\.)\s+Посланица[^\n]{0,75}Коринћанима/i, name: "1 Corinthians" },
  { pattern: /(?:Друга|2\.)\s+Посланица[^\n]{0,75}Коринћанима/i, name: "2 Corinthians" },
  { pattern: /Посланица[^\n]{0,75}Римљанима/i, name: "Romans" },
  { pattern: /Посланица[^\n]{0,75}Галатима/i, name: "Galatians" },
  { pattern: /Посланица[^\n]{0,75}Ефесцима/i, name: "Ephesians" },
  { pattern: /Посланица[^\n]{0,75}Филипљанима/i, name: "Philippians" },
  { pattern: /Посланица[^\n]{0,75}Колошанима/i, name: "Colossians" },
  { pattern: /(?:Прва|1\.)\s+Посланица[^\n]{0,75}Солуњанима/i, name: "1 Thessalonians" },
  { pattern: /(?:Друга|2\.)\s+Посланица[^\n]{0,75}Солуњанима/i, name: "2 Thessalonians" },
  { pattern: /Посланица[^\n]{0,75}Титу/i, name: "Titus" },
  { pattern: /Посланица[^\n]{0,75}Филимону/i, name: "Philemon" },
  { pattern: /Посланица[^\n]{0,75}Јеврејима/i, name: "Hebrews" },
  { pattern: /(?:Прва|1\.)\s+Посланица[^\n]{0,75}Петрова/i, name: "1 Peter" },
  { pattern: /(?:Друга|2\.)\s+Посланица[^\n]{0,75}Петрова/i, name: "2 Peter" },
  { pattern: /Посланица[^\n]{0,75}Јаковљева/i, name: "James" },
  { pattern: /(?:Прва|1\.)\s+Посланица[^\n]{0,75}Јованова/i, name: "1 John" },
  { pattern: /(?:Друга|2\.)\s+Посланица[^\n]{0,75}Јованова/i, name: "2 John" },
  { pattern: /(?:Трећа|3\.)\s+Посланица[^\n]{0,75}Јованова/i, name: "3 John" },
  { pattern: /Посланица[^\n]{0,75}Јудина/i, name: "Jude" },
  { pattern: /(?:Дјела|Дела)\s+(?:светих\s+)?апостол/i, name: "Acts" },
  { pattern: /Јеванђеље\s+(?:по\s+)?Матеј/i, name: "Matthew" },
  { pattern: /Јеванђеље\s+(?:по\s+)?Марко/i, name: "Mark" },
  { pattern: /Јеванђеље\s+(?:по\s+)?Лука/i, name: "Luke" },
  { pattern: /Јеванђеље\s+(?:по\s+)?Јован/i, name: "John" },
  { pattern: /Књига\s+пророка\s+Исаиј/i, name: "Isaiah" },
  { pattern: /Књига\s+Постања/i, name: "Genesis" },
  { pattern: /Књига\s+Изласка/i, name: "Exodus" },
  { pattern: /Приче\s+Соломонове/i, name: "Proverbs" },
  { pattern: /Псал(?:тир|ам)/i, name: "Psalms" },
  { pattern: /Откривење/i, name: "Revelation" },
];

/** Accept comma-separated chapter and verse plus semicolon-separated ranges. */
function expandReferences(book: string, raw: string): string[] {
  return raw.split(";").map(part => part.trim()).filter(Boolean).map(part => {
    const match = part.match(/^(\d+)\s*,\s*(\d+)(?:\s*[-–]\s*(\d+))?$/);
    return match ? `${book} ${match[1]}:${match[2]}${match[3] ? "-"+match[3] : ""}` : "";
  }).filter(Boolean);
}

function civilDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "UTC", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Extract citations only, not the copyrighted Serbian text. */
export function parseReadingReferences(html: string): {label: string; reference: string}[] {
  const $ = cheerio.load(html);
  $("script,style,nav,footer,header").remove();
  // Text content is often split between adjacent tags on the source site.
  const text = $("body").text().replace(/\s+/g, " ");
  const headings = /((?:(?:Прва|Друга|Трећа)\s+)?(?:Посланица|Јеванђеље|Књига|Дела|Дјела|Псалтир|Приче|Откривење)[^()]{0,150}?)\s*(?:зачало\s*\d+\s*\.?)?\s*\((\d+\s*,\s*\d+(?:\s*[-–]\s*\d+)?(?:\s*;\s*\d+\s*,\s*\d+(?:\s*[-–]\s*\d+)?)*)\)/giu;
  const readings: {label:string;reference:string}[] = [];
  for (const match of text.matchAll(headings)) {
    const title = match[1].trim();
    const book = BOOKS.find(b => b.pattern.test(title))?.name;
    if (!book) continue;
    for (const reference of expandReferences(book, match[2])) {
      if (!readings.some(r => r.reference === reference)) {
        readings.push({ label: book === "Matthew" || book === "Mark" || book === "Luke" || book === "John" ? "Gospel" : "Scripture", reference });
      }
    }
  }
  return readings.slice(0, 12);
}

/**
 * Optional secondary source: St. Theophan the Recluse, "Thoughts for Every Day".
 * Use only as model-side source context; do NOT republish the modern Serbian
 * translation or claim OrthodoxAI's English reflection is his direct wording.
 * If the source page changes structure, fail closed.
 */
export function extractTeofanCommentary(html: string): string | null {
  const $ = cheerio.load(html);
  $("script,style,nav,footer,header").remove();
  const body = $("body").text().replace(/\\s+/g, " ");
  const startLabel = "Свети Теофан Затворник:Мисли за сваки дан у години";
  const start = body.indexOf(startLabel);
  if (start < 0) return null;
  const from = start + startLabel.length;
  const ending = ["Повратак на Свето писмо", "Охридски пролог", "© Микро књига"];
  const possibleEnds = ending.map(label => body.indexOf(label, from)).filter(pos => pos >= from);
  const end = possibleEnds.length ? Math.min(...possibleEnds) : -1;
  if (end < 0) return null;
  const commentary = body.slice(from, end).trim();
  if (commentary.length < 100 || commentary.length > 9000) return null;
  return commentary.slice(0, 6000);
}

async function fetchTheophanContext(dateUrl: string): Promise<string | null> {
  try {
    const response = await fetch(`${dateUrl}?teofan=1`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return null;
    return extractTeofanCommentary(await response.text());
  } catch { return null; }
}

async function fetchEnglishText(reference: string): Promise<string | null> {
  try {
    const url = `https://bible-api.com/${encodeURIComponent(reference)}?translation=web`;
    const response = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return null;
    const data = await response.json() as { verses?: Array<{ text?: string }> };
    const text = (data.verses ?? []).map(v => v.text?.trim() ?? "").filter(Boolean).join(" ");
    return text.length > 0 && text.length < 24000 ? text : null;
  } catch { return null; }
}

export async function dailyScriptureReadingsFor(date: Date): Promise<DailyReadings | null> {
  const day = civilDate(date);
  const sourceUrl = `https://www.pravoslavno.rs/citanja/${day}`;
  try {
    const response = await fetch(sourceUrl, {
      next: { revalidate: 3600 },
      headers: { "User-Agent": "OrthodoxAI daily scripture reference reader (orthodoxai.app)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const html = await response.text();
    const refs = parseReadingReferences(html);
    if (!refs.length) return null;
    const readings = await Promise.all(refs.map(async r => ({
      ...r, englishText: await fetchEnglishText(r.reference),
    })));
    const teofanContext = await fetchTheophanContext(sourceUrl);
    return { sourceUrl, date: day, readings,
      ...(teofanContext ? { teofanContext, teofanSourceUrl: `${sourceUrl}?teofan=1#teofan` } : {}),
    };
  } catch { return null; }
}
