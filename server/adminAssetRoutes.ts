import { Router, type Request, type Response } from "express";
import { extname } from "node:path";
import { nanoid } from "nanoid";
import { z } from "zod";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";
import {
  getPortfolioFile,
  insertPortfolioFile,
  listPortfolioFiles,
  markPortfolioFileReady,
} from "./portfolioStore";

const router = Router();
const allowedMimeTypes = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const maxFileBytes = 12 * 1024 * 1024;

function statusForError(error: unknown) {
  const message = error instanceof Error ? error.message : "Request failed";
  if (message === "unauthenticated") return 401;
  if (message === "forbidden") return 403;
  return 500;
}

async function requireAdmin(req: Request) {
  try {
    const user = await sdk.authenticateRequest(req);
    if (user.role !== "admin") throw new Error("forbidden");
    return user;
  } catch (error) {
    if (error instanceof Error && error.message === "forbidden") throw error;
    throw new Error("unauthenticated");
  }
}

async function presignStorage(path: string, method: "put" | "get") {
  const apiUrl = ENV.forgeApiUrl;
  const apiKey = ENV.forgeApiKey;
  if (!apiUrl || !apiKey) throw new Error("Storage service is unavailable");
  const query = new URLSearchParams({ path });
  if (method === "get") query.set("expires", "300");
  const url = `${apiUrl.replace(/\/$/, "")}/v1/storage/presign/${method}?${query.toString()}`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${apiKey}` } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || typeof body.url !== "string") {
    console.error("[Portfolio files] Presign failed:", response.status, body);
    throw new Error("Could not prepare the private file operation");
  }
  return body.url as string;
}

router.get("/files", async (req, res) => {
  try {
    await requireAdmin(req);
    res.set("Cache-Control", "no-store").json(await listPortfolioFiles());
  } catch (error) {
    res.status(statusForError(error)).json({ error: "File list unavailable" });
  }
});

router.post("/files/prepare", async (req, res) => {
  try {
    await requireAdmin(req);
    const parsed = z.object({
      originalName: z.string().trim().min(1).max(255),
      mimeType: z.string().max(120),
      sizeBytes: z.number().int().positive().max(maxFileBytes),
      category: z.enum(["resume", "certificate", "profile", "supporting"]),
      publishNow: z.boolean().optional().default(false),
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid upload details" });
    const details = parsed.data;
    if (!allowedMimeTypes.has(details.mimeType)) return res.status(415).json({ error: "Only PDF, JPEG, PNG, and WebP files are supported" });
    if (details.category === "supporting" && details.publishNow) {
      return res.status(400).json({ error: "Supporting documents must remain private" });
    }
    const visibility = details.publishNow ? "public" : "private";
    const ext = extname(details.originalName).toLowerCase().replace(/[^.a-z0-9]/g, "");
    const fileId = nanoid(18);
    const objectKey = `${visibility}/portfolio/${fileId}${ext || ""}`;
    const uploadUrl = await presignStorage(objectKey, "put");
    await insertPortfolioFile({
      id: fileId,
      originalName: details.originalName.split(/[\\/]/).pop()!.slice(0, 255),
      objectKey,
      category: details.category,
      mimeType: details.mimeType,
      sizeBytes: details.sizeBytes,
      visibility,
      status: "pending",
    });
    res.set("Cache-Control", "no-store").json({ fileId, uploadUrl, visibility });
  } catch (error) {
    console.error("[Portfolio files] Upload preparation failed:", error);
    res.status(statusForError(error)).json({ error: "Could not prepare upload" });
  }
});

router.post("/files/:id/complete", async (req, res) => {
  try {
    await requireAdmin(req);
    const file = await getPortfolioFile(req.params.id);
    if (!file) return res.status(404).json({ error: "File record not found" });
    await markPortfolioFileReady(file.id);
    res.set("Cache-Control", "no-store").json({ ready: true });
  } catch (error) {
    console.error("[Portfolio files] Upload completion failed:", error);
    res.status(statusForError(error)).json({ error: "Could not complete upload" });
  }
});

router.get("/files/:id/download", async (req, res) => {
  try {
    await requireAdmin(req);
    const file = await getPortfolioFile(req.params.id);
    if (!file || file.status !== "ready") return res.status(404).json({ error: "File not found" });
    res.set("Cache-Control", "no-store");
    if (file.visibility === "public") {
      return res.redirect(302, `/manus-storage/${file.objectKey}`);
    }
    const url = await presignStorage(file.objectKey, "get");
    return res.redirect(302, url);
  } catch (error) {
    console.error("[Portfolio files] Download failed:", error);
    res.status(statusForError(error)).json({ error: "Could not download file" });
  }
});

export const adminAssetRouter = router;
