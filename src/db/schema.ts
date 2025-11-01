import { sqliteTable, integer, text, real, numeric, index } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import { sql } from "drizzle-orm";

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
    userId: integer("user_id").references(() => users.id),
    addressId: integer("address_id").references(() => addresses.id).notNull(),
    orderDate: text("order_date").default(sql`CURRENT_TIMESTAMP`).notNull(), 
    totalAmount: real("total_amount").notNull(), 
    orderStatus: text("order_status")
        .default("Your order has been received.")
        .notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const users = sqliteTable("users", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    authId: text("auth_user_id").notNull(),
    email: text("email"),
    authName: text("username"),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const addresses = sqliteTable("addresses", {
    id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
    userId: integer("user_id").references(() => users.id),
    name: text("name").notNull(),
    streetAddress: text("street_address").notNull(),
    city: text("city").notNull(),
    postCode: text("post_code").notNull(),
    country: text("country").notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const banners = sqliteTable("banners", {
    bannerId: integer("banner_id").primaryKey({ autoIncrement: true }).notNull(),
    image_id: integer("image_id").references(() => images.id).notNull(),
    name: text("name", { length: 255 }).notNull(),
    type: text("type", { length: 50 }).notNull(),
    linkUrl: text("link_url", { length: 255 }),
    description: text("description"),
  startDate: integer('start_date', { mode: 'timestamp_ms' }),
  endDate: integer('end_date', { mode: 'timestamp_ms' }),     
    isActive: integer("is_active", { mode: "boolean" }).default(true).notNull(),
    displayOrder: integer("display_order").default(0).notNull(),
    tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const themes = sqliteTable("themes", {
  id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
  name: text("name", { length: 255 }).notNull().unique(),
  properties: text("properties").notNull(), // Stores JSON string of CSS properties
  isActive: integer("is_active", { mode: "boolean" }).default(false).notNull(),
  tenantId: integer("tenant_id").references(() => tenants.id).notNull(),
});

export const tenants = sqliteTable("tenants", {
  id: integer("id").primaryKey({ autoIncrement: true }).notNull(),
  name: text("name", { length: 255 }).notNull().unique(),
  hostname: text("hostname", { length: 255 }).notNull().unique(),
});
