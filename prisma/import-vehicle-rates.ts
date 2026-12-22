import fs from "node:fs";
import path from "node:path";
import prisma from "../src/backend/lib/prisma";
import {
  applyVehicleRatesWorkbook,
  previewVehicleRatesWorkbook,
} from "../src/backend/lib/vehicle-rates/importer";

async function main() {
  const args = process.argv.slice(2);
  const previewOnly = args.includes("--preview");
  const customFile = args.find((a) => !a.startsWith("--"));

  const filePath = customFile
    ? path.resolve(customFile)
    : path.join(process.cwd(), "prisma", "data", "Lama_Tours_Vehicle_Rates_Checked.xlsx");

  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file not found at: ${filePath}`);
  }

  const buffer = fs.readFileSync(filePath);
  const preview = await previewVehicleRatesWorkbook(buffer);

  console.log("=== VEHICLE RATES IMPORT PREVIEW ===");
  console.log(`Workbook: ${filePath}`);
  console.log(
    `Parsed Services: ${preview.totalParsedServices} | Parsed Fares: ${preview.totalParsedFares}`
  );
  console.log(
    `Diff vs DB -> New: ${preview.newRows.length} | Changed: ${preview.changedRows.length} | Unchanged: ${preview.unchangedCount}`
  );
  console.log("\nCategory Counts:");
  for (const [cat, cnt] of Object.entries(preview.categoryCounts)) {
    console.log(`  - ${cat}: ${cnt}`);
  }
  console.log("\nDay Return Region Counts:");
  for (const [reg, cnt] of Object.entries(preview.dayReturnRegionCounts)) {
    console.log(`  - ${reg}: ${cnt}`);
  }

  if (preview.changedRows.length > 0) {
    console.log("\nChanged Rows Preview:");
    for (const ch of preview.changedRows.slice(0, 15)) {
      console.log(
        `  * [${ch.row.sourceRef}] ${ch.row.displayName}: ${ch.changes
          .map((c) => `${c.field} (${c.before} -> ${c.after})`)
          .join(", ")}`
      );
    }
  }

  if (previewOnly) {
    console.log("\n(--preview mode: no database writes executed)");
    return;
  }

  const result = await applyVehicleRatesWorkbook(buffer, {
    overwriteChanged: true,
  });
  console.log("\n=== APPLY RESULT ===");
  console.log(JSON.stringify(result, null, 2));
}

main()
  .catch((err) => {
    console.error("IMPORT FAILED:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
