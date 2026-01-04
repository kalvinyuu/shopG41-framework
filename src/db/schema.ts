import { sqliteTable, integer, text, real, uniqueIndex,} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const user = sqliteTable("user", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: integer("email_verified", { mode: "boolean" }).notNull(),
    image: text("image"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
    id: text("id").primaryKey(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", {
        mode: "timestamp",
    }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", {
        mode: "timestamp",
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }),
    updatedAt: integer("updated_at", { mode: "timestamp" }),
});

export const images = sqliteTable("images", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    url: text("url").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    name: text("name").notNull(),
    type: text("type").notNull(),
    productId: integer("product_id").references(() => productCatalouge.id),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const productCatalouge = sqliteTable("product_catalouge", {
    id: integer().primaryKey({ autoIncrement: true }).notNull(),
    name: text({ length: 100 }).notNull(),
    image: text("image", { length: 100 }).notNull(),
    shopBy: text({ length: 100 }).notNull(),
    price: real().notNull(),
    price_id: text("price_id").notNull(), // Stripe Price id
    inUse: integer("in_use", { mode: "boolean" }).default(true).notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const specificItem = sqliteTable("specific_item", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    productId: integer("product_id").references(() => productCatalouge.id).notNull(),
    size: text("size").notNull(),
    colour: integer("colour").references(() => colour.id).notNull(),
    ribbon: integer("ribbon").references(() => ribbon.id),
    message: text("message"),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const colour = sqliteTable("colour", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    colour: text("colour").notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const ribbon = sqliteTable("ribbon", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    ribbon: text("ribbon").notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const kidsSizes = sqliteTable("kids_size", {
    size: text("size").notNull(),
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const mensSizes = sqliteTable("mens_size", {
    size: text("size").notNull(),
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const womansSizes = sqliteTable("womans_size", {
    size: text("size").notNull(),
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const orderItems = sqliteTable("order_items", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    orderId: integer("order_id").references(() => orders.id).notNull(),
    specificItemId: integer("product_id").references(() => specificItem.id).notNull(),
    price: real("price").notNull(),
});

export const orders = sqliteTable("orders", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    customerId: integer("customer_id").references(() => customers.id),
    addressId: integer("address_id").references(() => addresses.id).notNull(),
    orderDate: text("order_date").default(sql`CURRENT_TIMESTAMP`).notNull(),
    totalAmount: real("total_amount").notNull(),
    orderStatus: text("order_status")
        .default("Your order has been received.")
        .notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const customers = sqliteTable("customers", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    authId: text("auth_user_id").notNull(),
    email: text("email"),
    authName: text("username"),
    tenantId: integer("tenant_id").references(() => tenants.id),
});

export const addresses = sqliteTable("addresses", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    customerId: integer("customer_id").references(() => customers.id),
    name: text("name").notNull(),
    streetAddress: text("street_address").notNull(),
    city: text("city").notNull(),
    postCode: text("post_code").notNull(),
    country: text("country").notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const banners = sqliteTable("banners", {
    id: integer("banner_id").primaryKey({ autoIncrement: true }).notNull(),
    image_id: integer("image_id").references(() => images.id).notNull(),
    type: text("type", { length: 50 }).notNull(),
    linkUrl: text("link_url", { length: 255 }),
    startDate: integer('start_date', { mode: 'timestamp_ms' }),
    endDate: integer('end_date', { mode: 'timestamp_ms' }),
    isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
    displayOrder: integer("display_order").default(0).notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const themes = sqliteTable("themes", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    name: text("name", { length: 255 }).notNull().unique(),
    properties: text("properties").notNull(),
    isActive: integer("is_active", { mode: "boolean" }).default(false).notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});


export const plans = sqliteTable("plans", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	name: text("name").notNull(),
	productLimit: real("product_limit").default(5).notNull(),
	storeLimit: integer("store_limit").default(1).notNull(),
	applicationFeePercent: real("application_fee_percent").default(2.5).notNull(),
	applicationFeeFixed: real("application_fee_fixed").default(20).notNull(),
	showAds: integer("show_ads", { mode: "boolean" }).default(true).notNull(),
	stripePriceId: text("stripe_price_id"),
	monthlyFee: real("monthly_fee").default(1500).notNull(),
	amountUsers: integer("amount_users").default(1).notNull(),
});
export const tenants = sqliteTable("tenants", {
    id: integer().primaryKey({ autoIncrement: true }).notNull(),
    name: text({ length: 255 }).notNull(),
    hostname: text({ length: 255 }).notNull(),
    authId: text("auth_user_id"), // Owner's Clerk ID
    stripeAccountId: text("stripe_account_id"),
    planId: integer("plan_id").references(() => plans.id).notNull(),
    subscriptionStatus: text("subscription_status", { enum: ['active', 'trialing', 'past_due', 'canceled', 'incomplete', 'incomplete_expired', 'unpaid'] }).default('active'),
    stripeSubscriptionId: text("stripe_subscription_id"),
    currentPeriodEnd: integer('current_period_end', { mode: 'timestamp_ms' }),
},
    (table) => [
        uniqueIndex("tenants_hostname_IDX").on(table.hostname),
        uniqueIndex("tenants_name_IDX").on(table.name),
    ]);
