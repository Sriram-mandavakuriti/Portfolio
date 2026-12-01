import { TRPCError } from "@trpc/server";
import { createHash } from "node:crypto";
import { z } from "zod";
import { portfolioContentSchema } from "../shared/portfolio";
import { ENV } from "./_core/env";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createContactMessage,
  listContactMessages,
  listPortfolioFiles,
  readPortfolioForAdmin,
  readPublicPortfolio,
  savePortfolio,
  updateContactMessageStatus,
} from "./portfolioStore";

const contactAttempts = new Map<string, number[]>();
const contactInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(320),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(200).optional(),
  startedAt: z.number().int().positive(),
});

function allowContactAttempt(ip: string): boolean {
  const now = Date.now();
  const recent = (contactAttempts.get(ip) ?? []).filter(time => now - time < 60 * 60 * 1000);
  if (recent.length >= 5) return false;
  recent.push(now);
  contactAttempts.set(ip, recent);
  if (contactAttempts.size > 2000) {
    for (const [key, values] of contactAttempts) {
      if (!values.some(time => now - time < 60 * 60 * 1000)) contactAttempts.delete(key);
    }
  }
  return true;
}

async function notifyProjectOwner(title: string, content: string) {
  const apiUrl = ENV.forgeApiUrl;
  const apiKey = ENV.forgeApiKey;
  if (!apiUrl || !apiKey) return;
  try {
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/webdevtoken.v1.WebDevService/SendNotification`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "connect-protocol-version": "1",
      },
      body: JSON.stringify({ title, content }),
    });
    if (!response.ok) {
      const text = await response.text();
      console.warn("[Contact] Owner notification was not accepted:", response.status, text.slice(0, 400));
    }
  } catch (error) {
    console.warn("[Contact] Owner notification failed after message was stored:", error);
  }
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieName = "webdev_app_session";
      ctx.res.clearCookie(cookieName, { path: "/", maxAge: -1, httpOnly: true, secure: true, sameSite: "none" });
      return { success: true } as const;
    }),
  }),
  portfolio: router({
    getPublic: publicProcedure.query(async () => readPublicPortfolio()),
    submitContact: publicProcedure.input(contactInputSchema).mutation(async ({ ctx, input }) => {
      // Honeypot submissions are discarded; normal submissions are always written before success.
      if (input.website) return { accepted: true } as const;
      if (Date.now() - input.startedAt < 1500) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Please take a moment and try again." });
      }
      const ip = ctx.req.ip || "unknown-client";
      if (!allowContactAttempt(ip)) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Please wait before sending another message." });
      }
      const sourceHash = createHash("sha256").update(ip).digest("hex");
      let id: number;
      try {
        id = await createContactMessage({
          name: input.name,
          email: input.email,
          subject: input.subject,
          message: input.message,
          sourceHash,
        });
      } catch (error) {
        console.error("[Contact] Message could not be stored:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The message could not be saved. Please try again later or email directly." });
      }
      await notifyProjectOwner("New portfolio contact message", `Message #${id}\nFrom: ${input.name} <${input.email}>\nSubject: ${input.subject}\n\n${input.message.slice(0, 3000)}`);
      return { accepted: true, id } as const;
    }),
    adminGet: adminProcedure.query(async () => readPortfolioForAdmin()),
    adminSave: adminProcedure.input(portfolioContentSchema).mutation(async ({ input }) => {
      try {
        await savePortfolio(input);
        return { saved: true, updatedAt: new Date() } as const;
      } catch (error) {
        console.error("[Portfolio] Admin save failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Portfolio content could not be saved." });
      }
    }),
    inbox: adminProcedure.query(async () => listContactMessages()),
    updateMessage: adminProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["new", "read", "archived"]) })).mutation(async ({ input }) => {
      await updateContactMessageStatus(input.id, input.status);
      return { saved: true } as const;
    }),
    files: adminProcedure.query(async () => listPortfolioFiles()),
  }),
});

export type AppRouter = typeof appRouter;
