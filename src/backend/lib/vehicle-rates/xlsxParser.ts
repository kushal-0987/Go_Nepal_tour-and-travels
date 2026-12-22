import zlib from "node:zlib";
import {
  cleanRateDisplayName,
  type DayReturnRegion,
  type RateCategorySlug,
  type RateVehicleCode,
} from "./constants";

export interface ParsedRateRow {
  sourceRef: string;
  sheetName: string;
  section: string;
  itemNo: number;
  sourceName: string;
  displayName: string;
  categorySlug: RateCategorySlug;
  region: DayReturnRegion | null;
  distanceKm: number | null;
  sourcePage: number;
  hasAsterisk: boolean;
  sortOrder: number;
  fares: Record<RateVehicleCode, number>;
}

const TARGET_SHEETS = ["Charges & Sightseeing", "Route Rates"] as const;

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function readZipEntries(buffer: Buffer): Map<string, Buffer> {
  if (
    buffer.length < 22 ||
    buffer[0] !== 0x50 ||
    buffer[1] !== 0x4b ||
    buffer[2] !== 0x03 ||
    buffer[3] !== 0x04
  ) {
    throw new Error("Invalid .xlsx file: not a valid ZIP archive.");
  }

  const minEocdPos = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= minEocdPos; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error("Invalid .xlsx file: End of Central Directory not found.");
  }

  const cdSize = buffer.readUInt32LE(eocdOffset + 12);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const cdEnd = Math.min(buffer.length, cdOffset + cdSize);

  const entries = new Map<string, Buffer>();
  let cursor = cdOffset;

  while (cursor + 46 <= cdEnd) {
    if (buffer.readUInt32LE(cursor) !== 0x02014b50) break;
    const compression = buffer.readUInt16LE(cursor + 10);
    const compSize = buffer.readUInt32LE(cursor + 20);
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);

    const entryName = buffer
      .toString("utf8", cursor + 46, cursor + 46 + nameLen)
      .replace(/^\/+/, "");

    if (
      localHeaderOffset + 30 <= buffer.length &&
      buffer.readUInt32LE(localHeaderOffset) === 0x04034b50
    ) {
      const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
      const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      if (dataStart + compSize <= buffer.length) {
        const compressed = buffer.subarray(dataStart, dataStart + compSize);
        if (compression === 0) {
          entries.set(entryName, compressed);
        } else if (compression === 8) {
          entries.set(entryName, zlib.inflateRawSync(compressed));
        }
      }
    }

    cursor += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

function parseSharedStrings(xml: string): string[] {
  const strings: string[] = [];
  const siRegex = /<(?:[A-Za-z0-9_]+:)?si\b[^>]*>([\s\S]*?)<\/(?:[A-Za-z0-9_]+:)?si>/g;
  let siMatch: RegExpExecArray | null;
  while ((siMatch = siRegex.exec(xml)) !== null) {
    const inner = siMatch[1];
    const tRegex = /<(?:[A-Za-z0-9_]+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:[A-Za-z0-9_]+:)?t>/g;
    let text = "";
    let tMatch: RegExpExecArray | null;
    while ((tMatch = tRegex.exec(inner)) !== null) {
      text += decodeXmlEntities(tMatch[1]);
    }
    strings.push(text);
  }
  return strings;
}

function colLettersToIndex(letters: string): number {
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx; // 1-based (A = 1)
}

function parseWorksheetCells(
  sheetXml: string,
  sharedStrings: string[]
): Map<number, Map<number, string>> {
  const rows = new Map<number, Map<number, string>>();
  const rowRegex = /<(?:[A-Za-z0-9_]+:)?row\b([^>]*)>([\s\S]*?)<\/(?:[A-Za-z0-9_]+:)?row>/g;
  let rowMatch: RegExpExecArray | null;

  while ((rowMatch = rowRegex.exec(sheetXml)) !== null) {
    const rowAttrs = rowMatch[1];
    const rowBody = rowMatch[2];
    const rAttr = /\br="(\d+)"/.exec(rowAttrs);
    const fallbackRowNum = rAttr ? parseInt(rAttr[1], 10) : rows.size + 1;

    const cellRegex =
      /<(?:[A-Za-z0-9_]+:)?c\b((?:[^/>"']|"[^"]*"|'[^']*')*)(?:\/>|>([\s\S]*?)<\/(?:[A-Za-z0-9_]+:)?c>)/g;
    let cellMatch: RegExpExecArray | null;
    let autoCol = 0;

    while ((cellMatch = cellRegex.exec(rowBody)) !== null) {
      autoCol++;
      const cAttrs = cellMatch[1];
      const cBody = cellMatch[2] ?? "";

      const refMatch = /\br="([A-Z]+)(\d+)"/.exec(cAttrs);
      const colIdx = refMatch ? colLettersToIndex(refMatch[1]) : autoCol;
      const rowIdx = refMatch ? parseInt(refMatch[2], 10) : fallbackRowNum;
      const typeMatch = /\bt="([^"]+)"/.exec(cAttrs);
      const cellType = typeMatch ? typeMatch[1] : "";

      let val = "";
      if (cellType === "inlineStr") {
        const tRegex = /<(?:[A-Za-z0-9_]+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:[A-Za-z0-9_]+:)?t>/g;
        let tMatch: RegExpExecArray | null;
        while ((tMatch = tRegex.exec(cBody)) !== null) {
          val += decodeXmlEntities(tMatch[1]);
        }
      } else {
        const vMatch = /<(?:[A-Za-z0-9_]+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:[A-Za-z0-9_]+:)?v>/.exec(cBody);
        if (vMatch) {
          const rawV = decodeXmlEntities(vMatch[1]);
          if (cellType === "s") {
            const ssIdx = parseInt(rawV, 10);
            val = sharedStrings[ssIdx] ?? "";
          } else {
            val = rawV;
          }
        }
      }

      if (!rows.has(rowIdx)) rows.set(rowIdx, new Map());
      rows.get(rowIdx)!.set(colIdx, val);
    }
  }

  return rows;
}

function classifyRow(
  sheetName: string,
  section: string,
  itemNo: number,
  sourceName: string
): { categorySlug: RateCategorySlug; region: DayReturnRegion | null } {
  const secNorm = section.trim();
  const secLower = secNorm.toLowerCase();
  const nameNorm = sourceName.trim();

  if (sheetName === "Charges & Sightseeing") {
    if (secLower.startsWith("airport route")) {
      return { categorySlug: "airport-other-charges", region: null };
    }
    if (secLower.startsWith("ktm half day")) {
      return { categorySlug: "kathmandu-half-day", region: null };
    }
    if (secLower.startsWith("full day sight")) {
      return { categorySlug: "kathmandu-full-day", region: null };
    }
    throw new Error(
      `Unrecognized section "${section}" in sheet "${sheetName}".`
    );
  }

  // Sheet 2: Route Rates
  // 1) Airport & Other Charges additions from Butwal section
  if (
    secLower.includes("butwal") &&
    (nameNorm === "Per Km Rate" ||
      nameNorm.startsWith("Within Ring Road (Tour Officer/Guide"))
  ) {
    return { categorySlug: "airport-other-charges", region: null };
  }

  // 2) Pokhara Local: Gorkha/Pokhara section, items 10-18
  if (secLower.includes("gorkha") && itemNo >= 10 && itemNo <= 18) {
    return { categorySlug: "pokhara-local", region: null };
  }

  // 3) Multi-Day Tours: Round Trip Route section (2), plus Muktinath (Gorkha/Pokhara item 23)
  if (
    secLower === "round trip route" ||
    (secLower.includes("gorkha") && itemNo === 23)
  ) {
    return { categorySlug: "multi-day-tours", region: null };
  }

  // 4) All remaining rows -> Day Return Trips with one of 8 regions
  let region: DayReturnRegion;
  if (secLower.startsWith("trishuli dhunche")) {
    region = "Trishuli, Dhunche & Rasuwa";
  } else if (secLower.startsWith("daman simbhanjyang")) {
    region = "Daman & Simbhanjyang";
  } else if (secLower.includes("namobuddha")) {
    region = "Namobuddha, Kodari & Jiri";
  } else if (secLower.includes("charaudi")) {
    region = "Charaudi & Mugling";
  } else if (secLower.includes("gorkha")) {
    region = "Gorkha, Pokhara & Beni";
  } else if (secLower.includes("chitawan") || secLower.includes("narayanghat")) {
    region = "Chitwan & Narayanghat";
  } else if (secLower.includes("hetauda")) {
    region = "Hetauda, Birgunj & East";
  } else if (secLower.includes("butwal")) {
    region = "Butwal, Lumbini & West";
  } else {
    throw new Error(
      `Cannot map section "${section}" in "${sheetName}" to a Day Return region.`
    );
  }

  return { categorySlug: "day-return-trips", region };
}

function parseStrictInteger(
  raw: string | undefined,
  context: string
): number {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) {
    throw new Error(`Missing numeric value for ${context}.`);
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0) {
    throw new Error(
      `Invalid integer "${trimmed}" for ${context} (must be a non-negative whole number).`
    );
  }
  return num;
}

/**
 * Parses and validates `Lama_Tours_Vehicle_Rates_Checked.xlsx`.
 * Rejects the entire workbook if any required sheet/header is missing or any fare is non-numeric.
 */
export function parseVehicleRatesWorkbook(buffer: Buffer): ParsedRateRow[] {
  const entries = readZipEntries(buffer);

  const workbookBuf = entries.get("xl/workbook.xml");
  const relsBuf = entries.get("xl/_rels/workbook.xml.rels");
  if (!workbookBuf || !relsBuf) {
    throw new Error("Invalid .xlsx file: missing xl/workbook.xml or relationships.");
  }

  const sharedStrings = entries.has("xl/sharedStrings.xml")
    ? parseSharedStrings(entries.get("xl/sharedStrings.xml")!.toString("utf8"))
    : [];

  const relsXml = relsBuf.toString("utf8");
  const ridToTarget = new Map<string, string>();
  const relRegex = /<(?:[A-Za-z0-9_]+:)?Relationship\b([^>]*)\/?>/g;
  let relMatch: RegExpExecArray | null;
  while ((relMatch = relRegex.exec(relsXml)) !== null) {
    const attrs = relMatch[1];
    const idM = /\bId="([^"]+)"/.exec(attrs);
    const targetM = /\bTarget="([^"]+)"/.exec(attrs);
    if (idM && targetM) {
      const cleanTarget = targetM[1].replace(/^\/+/, "");
      ridToTarget.set(
        idM[1],
        cleanTarget.startsWith("xl/") ? cleanTarget : `xl/${cleanTarget}`
      );
    }
  }

  const workbookXml = workbookBuf.toString("utf8");
  const sheetToEntry = new Map<string, string>();
  const sheetRegex = /<(?:[A-Za-z0-9_]+:)?sheet\b([^>]*)\/?>/g;
  let sheetMatch: RegExpExecArray | null;
  while ((sheetMatch = sheetRegex.exec(workbookXml)) !== null) {
    const attrs = sheetMatch[1];
    const nameM = /\bname="([^"]+)"/.exec(attrs);
    const ridM = /\br:id="([^"]+)"/.exec(attrs);
    if (nameM && ridM) {
      const sheetName = decodeXmlEntities(nameM[1]);
      const entryPath = ridToTarget.get(ridM[1]);
      if (entryPath) sheetToEntry.set(sheetName, entryPath);
    }
  }

  const results: ParsedRateRow[] = [];
  const seenRefs = new Set<string>();
  let globalSort = 0;

  for (const sheetName of TARGET_SHEETS) {
    const entryPath = sheetToEntry.get(sheetName);
    if (!entryPath || !entries.has(entryPath)) {
      throw new Error(
        `Missing required worksheet "${sheetName}" in Excel workbook.`
      );
    }

    const cellsByRow = parseWorksheetCells(
      entries.get(entryPath)!.toString("utf8"),
      sharedStrings
    );

    // Validate headers on row 5
    const headerRow = cellsByRow.get(5);
    if (!headerRow) {
      throw new Error(
        `Missing header row 5 in worksheet "${sheetName}".`
      );
    }

    const expectedCols: { col: number; label: string; match: RegExp }[] = [
      { col: 1, label: "Section", match: /^section$/i },
      { col: 2, label: "Item No.", match: /^item\s*no\.?$/i },
      { col: 3, label: "Particulars", match: /^particulars$/i },
      { col: 4, label: "K.M", match: /^k\.?m\.?$/i },
      { col: 5, label: "CAR", match: /^car(?:\s*\[.*\])?$/i },
      { col: 6, label: "VAN", match: /^van(?:\s*\[.*\])?$/i },
      { col: 7, label: "HIACE", match: /^hiace(?:\s*\[.*\])?$/i },
      { col: 8, label: "COASTER", match: /^coaster(?:\s*\[.*\])?$/i },
      { col: 9, label: "BUS", match: /^bus(?:\s*\[.*\])?$/i },
      { col: 10, label: "Source Page", match: /^source\s*page$/i },
    ];

    for (const exp of expectedCols) {
      const actual = (headerRow.get(exp.col) ?? "").trim();
      if (!exp.match.test(actual)) {
        throw new Error(
          `Missing or invalid column header in "${sheetName}" row 5 col ${exp.col}: expected "${exp.label}", found "${actual || "(blank)"}".`
        );
      }
    }

    const sortedRowNums = Array.from(cellsByRow.keys())
      .filter((r) => r >= 6)
      .sort((a, b) => a - b);

    for (const rNum of sortedRowNums) {
      const rowMap = cellsByRow.get(rNum)!;
      const section = (rowMap.get(1) ?? "").trim();
      const itemNoRaw = (rowMap.get(2) ?? "").trim();
      const sourceName = (rowMap.get(3) ?? "").trim();

      // Skip completely empty trailing rows
      const hasAnyData = Array.from({ length: 10 }, (_, idx) =>
        (rowMap.get(idx + 1) ?? "").trim()
      ).some(Boolean);
      if (!hasAnyData) continue;

      if (!section || !itemNoRaw || !sourceName) {
        throw new Error(
          `Incomplete row in "${sheetName}" row ${rNum}: Section, Item No., and Particulars are required.`
        );
      }

      const itemNo = parseStrictInteger(
        itemNoRaw,
        `"${sheetName}" row ${rNum} Item No.`
      );

      const kmRaw = (rowMap.get(4) ?? "").trim();
      const distanceKm =
        kmRaw === ""
          ? null
          : parseStrictInteger(kmRaw, `"${sheetName}" row ${rNum} K.M`);

      const fares: Record<RateVehicleCode, number> = {
        CAR: parseStrictInteger(
          rowMap.get(5),
          `"${sheetName}" row ${rNum} (${sourceName}) CAR fare`
        ),
        VAN: parseStrictInteger(
          rowMap.get(6),
          `"${sheetName}" row ${rNum} (${sourceName}) VAN fare`
        ),
        HIACE: parseStrictInteger(
          rowMap.get(7),
          `"${sheetName}" row ${rNum} (${sourceName}) HIACE fare`
        ),
        COASTER: parseStrictInteger(
          rowMap.get(8),
          `"${sheetName}" row ${rNum} (${sourceName}) COASTER fare`
        ),
        BUS: parseStrictInteger(
          rowMap.get(9),
          `"${sheetName}" row ${rNum} (${sourceName}) BUS fare`
        ),
      };

      const sourcePage = parseStrictInteger(
        rowMap.get(10),
        `"${sheetName}" row ${rNum} Source Page`
      );

      const sourceRef = `${sheetName}::${section}::${itemNo}`;
      if (seenRefs.has(sourceRef)) {
        throw new Error(
          `Duplicate source_ref "${sourceRef}" found in "${sheetName}" row ${rNum}.`
        );
      }
      seenRefs.add(sourceRef);

      const { categorySlug, region } = classifyRow(
        sheetName,
        section,
        itemNo,
        sourceName
      );

      globalSort++;
      results.push({
        sourceRef,
        sheetName,
        section,
        itemNo,
        sourceName,
        displayName: cleanRateDisplayName(sourceName),
        categorySlug,
        region,
        distanceKm,
        sourcePage,
        hasAsterisk: sourceName.includes("*"),
        sortOrder: globalSort,
        fares,
      });
    }
  }

  if (results.length === 0) {
    throw new Error("Workbook contained 0 valid rate rows.");
  }

  return results;
}
