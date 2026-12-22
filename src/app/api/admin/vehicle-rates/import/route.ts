import { NextResponse } from "next/server";
import { requireAdminApi } from "@/backend/lib/auth/guards";
import {
  applyVehicleRatesWorkbook,
  previewVehicleRatesWorkbook,
} from "@/backend/lib/vehicle-rates/importer";
import { serializeAdminRatePayload } from "../route";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const auth = await requireAdminApi(request, { permission: "trips:write" });
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");
    const mode = String(formData.get("mode") || "preview").toLowerCase();

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Please attach an Excel (.xlsx) workbook." },
        { status: 400 }
      );
    }

    if (!fileEntry.name.toLowerCase().endsWith(".xlsx")) {
      return NextResponse.json(
        { ok: false, error: "Only .xlsx Excel workbooks are supported." },
        { status: 400 }
      );
    }

    if (fileEntry.size === 0 || fileEntry.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Workbook must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuf = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);

    if (mode === "preview") {
      const preview = await previewVehicleRatesWorkbook(buffer);
      return NextResponse.json({
        ok: true,
        mode: "preview",
        preview,
      });
    }

    if (mode === "apply") {
      const overwriteChangedRaw = formData.get("overwriteChanged");
      const overwriteChanged =
        overwriteChangedRaw === null
          ? true
          : String(overwriteChangedRaw) === "true";

      let allowedChangedRefs: string[] | undefined;
      const allowedRaw = formData.get("allowedChangedRefs");
      if (typeof allowedRaw === "string" && allowedRaw.trim()) {
        try {
          const parsed = JSON.parse(allowedRaw);
          if (Array.isArray(parsed)) {
            allowedChangedRefs = parsed.map(String);
          }
        } catch {
          return NextResponse.json(
            { ok: false, error: "Invalid allowedChangedRefs JSON list." },
            { status: 400 }
          );
        }
      }

      const result = await applyVehicleRatesWorkbook(buffer, {
        overwriteChanged,
        allowedChangedRefs,
      });
      const payload = await serializeAdminRatePayload();

      return NextResponse.json({
        ok: true,
        mode: "apply",
        result,
        ...payload,
      });
    }

    return NextResponse.json(
      { ok: false, error: 'Invalid mode. Expected "preview" or "apply".' },
      { status: 400 }
    );
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Workbook validation failed. Import rejected.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
