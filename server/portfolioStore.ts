import { desc, eq } from "drizzle-orm";
import {
  contactMessages,
  portfolioContent as portfolioContentTable,
  portfolioFiles,
} from "../drizzle/schema";
import {
  defaultPortfolioContent,
  portfolioContentSchema,
  type PortfolioContent,
} from "../shared/portfolio";
import { privateContactDefaults } from "./privateDefaults";
import { getDb } from "./db";

export async function readPortfolioForAdmin(): Promise<PortfolioContent> {
  const db = await getDb();
  if (!db) return withPrivateDefaults(defaultPortfolioContent);
  const rows = await db.select().from(portfolioContentTable).where(eq(portfolioContentTable.id, 1)).limit(1);
  if (!rows.length) return withPrivateDefaults(defaultPortfolioContent);
  try {
    const parsed = portfolioContentSchema.safeParse(JSON.parse(rows[0].document));
    if (parsed.success) return withPrivateDefaults(parsed.data);
    console.error("[Portfolio] Stored content failed validation; serving defaults.");
  } catch (error) {
    console.error("[Portfolio] Stored content could not be parsed:", error);
  }
  return withPrivateDefaults(defaultPortfolioContent);
}

function withPrivateDefaults(content: PortfolioContent): PortfolioContent {
  return {
    ...content,
    profile: {
      ...content.profile,
      phone: content.profile.phone || privateContactDefaults.phone,
      phonePublic: content.profile.phonePublic ?? false,
    },
  };
}

export async function readPublicPortfolio(): Promise<PortfolioContent> {
  const content = await readPortfolioForAdmin();
  const profile = { ...content.profile };
  const files = await listPortfolioFiles().catch(() => []);
  const publicFileIds = new Set(files.filter(file => file.status === "ready" && file.visibility === "public").map(file => file.id));
  if (!profile.phonePublic) delete profile.phone;
  if (!profile.resumeFileId || !publicFileIds.has(profile.resumeFileId)) delete profile.resumeFileId;
  if (!profile.avatarUrl?.startsWith("https://") && !profile.avatarUrl?.startsWith("/manus-storage/public/")) delete profile.avatarUrl;
  const certifications = content.certifications.map(certification => {
    const result = { ...certification };
    if (!result.fileId || !publicFileIds.has(result.fileId)) delete result.fileId;
    return result;
  });
  return { ...content, profile, certifications };
}

export async function savePortfolio(content: PortfolioContent): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Managed database is unavailable");
  const document = JSON.stringify(content);
  await db.insert(portfolioContentTable).values({ id: 1, document }).onDuplicateKeyUpdate({
    set: { document, updatedAt: new Date() },
  });
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
  sourceHash: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Managed database is unavailable");
  const result = await db.insert(contactMessages).values(input);
  return Number((result as any)[0]?.insertId ?? 0);
}

export async function listContactMessages() {
  const db = await getDb();
  if (!db) throw new Error("Managed database is unavailable");
  return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(250);
}

export async function updateContactMessageStatus(id: number, status: "new" | "read" | "archived") {
  const db = await getDb();
  if (!db) throw new Error("Managed database is unavailable");
  await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, id));
}

export async function listPortfolioFiles() {
  const db = await getDb();
  if (!db) throw new Error("Managed database is unavailable");
  return db.select().from(portfolioFiles).orderBy(desc(portfolioFiles.createdAt)).limit(250);
}

export async function getPortfolioFile(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Managed database is unavailable");
  const rows = await db.select().from(portfolioFiles).where(eq(portfolioFiles.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function insertPortfolioFile(file: typeof portfolioFiles.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Managed database is unavailable");
  await db.insert(portfolioFiles).values(file);
}

export async function markPortfolioFileReady(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Managed database is unavailable");
  await db.update(portfolioFiles).set({ status: "ready" }).where(eq(portfolioFiles.id, id));
}
