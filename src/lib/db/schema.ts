import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const accounts = sqliteTable("accounts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type").notNull(), // checking | savings | credit | investment_cash
  currency: text("currency").notNull().default("BRL"),
  initialBalance: real("initial_balance").notNull().default(0),
  color: text("color").default("#22c55e"),
  createdAt: text("created_at").notNull(),
});

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type").notNull(), // income | expense
  incomeKind: text("income_kind"), // salary | extra (só para type=income)
  icon: text("icon").default("circle"),
  color: text("color").default("#64748b"),
});

export const transactions = sqliteTable("transactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  accountId: integer("account_id")
    .notNull()
    .references(() => accounts.id),
  categoryId: integer("category_id").references(() => categories.id),
  transferToAccountId: integer("transfer_to_account_id").references(
    () => accounts.id
  ),
  date: text("date").notNull(),
  description: text("description").notNull(),
  amount: real("amount").notNull(),
  currency: text("currency").notNull().default("BRL"),
  exchangeRate: real("exchange_rate").default(1),
  amountBrl: real("amount_brl").notNull(),
  type: text("type").notNull(), // income | expense | transfer
  createdAt: text("created_at").notNull(),
});

export const budgets = sqliteTable("budgets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  categoryId: integer("category_id")
    .notNull()
    .references(() => categories.id),
  month: text("month").notNull(), // YYYY-MM
  limitBrl: real("limit_brl").notNull(),
});

export const goals = sqliteTable("goals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  targetBrl: real("target_brl").notNull(),
  currentBrl: real("current_brl").notNull().default(0),
  deadline: text("deadline"),
  color: text("color").default("#3b82f6"),
  createdAt: text("created_at").notNull(),
});

export const brokers = sqliteTable("brokers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
});

export const assets = sqliteTable("assets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  brokerId: integer("broker_id").references(() => brokers.id),
  type: text("type").notNull(), // cdb | treasury | stock | fii | fund
  symbol: text("symbol"),
  name: text("name").notNull(),
  currency: text("currency").notNull().default("BRL"),
});

export const positions = sqliteTable("positions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  assetId: integer("asset_id")
    .notNull()
    .references(() => assets.id),
  quantity: real("quantity").notNull(),
  avgCost: real("avg_cost").notNull(),
  currentPrice: real("current_price"),
  currency: text("currency").notNull().default("BRL"),
  updatedAt: text("updated_at").notNull(),
});

export const investmentTransactions = sqliteTable("investment_transactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  assetId: integer("asset_id")
    .notNull()
    .references(() => assets.id),
  date: text("date").notNull(),
  type: text("type").notNull(), // buy | sell | dividend
  quantity: real("quantity").notNull(),
  price: real("price").notNull(),
  fees: real("fees").default(0),
  currency: text("currency").notNull().default("BRL"),
  exchangeRate: real("exchange_rate").default(1),
  amountBrl: real("amount_brl").notNull(),
  createdAt: text("created_at").notNull(),
});

export const exchangeRates = sqliteTable("exchange_rates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fromCurrency: text("from_currency").notNull(),
  toCurrency: text("to_currency").notNull().default("BRL"),
  rate: real("rate").notNull(),
  date: text("date").notNull(),
});

export const imports = sqliteTable("imports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  filename: text("filename").notNull(),
  status: text("status").notNull(),
  rowsImported: integer("rows_imported").default(0),
  createdAt: text("created_at").notNull(),
});
