import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const seatRecords = sqliteTable(
  "seat_records",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    type: text("type", { enum: ["swap", "sell", "buy"] }).notNull(),
    fromArea: text("from_area").notNull().default(""),
    toArea: text("to_area").notNull().default(""),
    price: text("price").notNull().default(""),
    extra: text("extra").notNull().default(""),
    contact: text("contact").notNull(),
    group: text("group_name").notNull().default(""),
    note: text("note").notNull().default(""),
    artist: text("artist").notNull(),
    session: text("session").notNull(),
    status: text("status", { enum: ["active", "closed"] }).notNull().default("active"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("idx_seat_records_status_created_at").on(table.status, table.createdAt)],
);
