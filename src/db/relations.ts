import { relations } from "drizzle-orm";
import {
  productCatalouge,
  images,
  banners,
  tenants,
  specificItem,
  colour,
  ribbon,
  kidsSizes,
  mensSizes,
  womansSizes,
  orders,
  customers,
  addresses,
  themes,
} from "./schema";

export const imagesRelations = relations(images, ({ one }) => ({
  product: one(productCatalouge, {
    fields: [images.productId],
    references: [productCatalouge.id],
  }),
  tenant: one(tenants, {
    fields: [images.tenantId],
    references: [tenants.id],
  }),
}));

export const productCatalougeRelations = relations(
  productCatalouge,
  ({ many, one }) => ({
    images: many(images),
    tenant: one(tenants, {
      fields: [productCatalouge.tenantId],
      references: [tenants.id],
    }),
  })
);

export const bannersRelations = relations(banners, ({ one }) => ({
  image: one(images, {
    fields: [banners.image_id],
    references: [images.id],
  }),
  tenant: one(tenants, {
    fields: [banners.tenantId],
    references: [tenants.id],
  }),
}));

export const specificItemRelations = relations(specificItem, ({ one }) => ({
  tenant: one(tenants, {
    fields: [specificItem.tenantId],
    references: [tenants.id],
  }),
}));

export const colourRelations = relations(colour, ({ one }) => ({
  tenant: one(tenants, {
    fields: [colour.tenantId],
    references: [tenants.id],
  }),
}));

export const ribbonRelations = relations(ribbon, ({ one }) => ({
  tenant: one(tenants, {
    fields: [ribbon.tenantId],
    references: [tenants.id],
  }),
}));

export const kidsSizesRelations = relations(kidsSizes, ({ one }) => ({
  tenant: one(tenants, {
    fields: [kidsSizes.tenantId],
    references: [tenants.id],
  }),
}));

export const mensSizesRelations = relations(mensSizes, ({ one }) => ({
  tenant: one(tenants, {
    fields: [mensSizes.tenantId],
    references: [tenants.id],
  }),
}));

export const womansSizesRelations = relations(womansSizes, ({ one }) => ({
  tenant: one(tenants, {
    fields: [womansSizes.tenantId],
    references: [tenants.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  tenant: one(tenants, {
    fields: [orders.tenantId],
    references: [tenants.id],
  }),
}));

export const customersRelations = relations(customers, ({ one }) => ({
  tenant: one(tenants, {
    fields: [customers.tenantId],
    references: [tenants.id],
  }),
}));

export const addressesRelations = relations(addresses, ({ one }) => ({
  tenant: one(tenants, {
    fields: [addresses.tenantId],
    references: [tenants.id],
  }),
}));

export const themesRelations = relations(themes, ({ one }) => ({
  tenant: one(tenants, {
    fields: [themes.tenantId],
    references: [tenants.id],
  }),
}));

export const tenantsRelations = relations(tenants, ({ many }) => ({
  images: many(images),
  productCatalouges: many(productCatalouge),
  banners: many(banners),
  specificItems: many(specificItem),
  colours: many(colour),
  ribbons: many(ribbon),
  kidsSizes: many(kidsSizes),
  mensSizes: many(mensSizes),
  womansSizes: many(womansSizes),
  orders: many(orders),
  customers: many(customers),
  addresses: many(addresses),
  themes: many(themes),
}));