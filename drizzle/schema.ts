import { int, longtext, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const portfolioContent = mysqlTable("portfolio_content", {
  id: int("id").primaryKey(),
  document: longtext("document").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const contactMessages = mysqlTable("contact_messages", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 180 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["new", "read", "archived"]).default("new").notNull(),
  sourceHash: varchar("sourceHash", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const portfolioFiles = mysqlTable("portfolio_files", {
  id: varchar("id", { length: 80 }).primaryKey(),
  originalName: varchar("originalName", { length: 255 }).notNull(),
  objectKey: varchar("objectKey", { length: 255 }).notNull().unique(),
  category: mysqlEnum("category", ["resume", "certificate", "profile", "supporting"]).notNull(),
  mimeType: varchar("mimeType", { length: 120 }).notNull(),
  sizeBytes: int("sizeBytes").notNull(),
  visibility: mysqlEnum("visibility", ["private", "public"]).default("private").notNull(),
  status: mysqlEnum("status", ["pending", "ready"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
