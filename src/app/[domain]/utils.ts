"use server";
import { cache } from "react";
import {
  productCatalouge,
  colour,
  ribbon,
  mensSizes,
  womansSizes,
  kidsSizes,
  images,
  customers,
  orders,
  orderItems,
  addresses,
  specificItem,
  tenants,
  banners,
  plans,
} from "@/db/schema";
import { db } from "@/db/index";
import { eq, and, inArray } from "drizzle-orm";
import { Addresses, SpecificItem, Roles } from "@/app/types";
import { Customer, Product, Image, SizeRibbonChartSchema, AddressSchema, SpecificItemSchema } from "@/app/zod";
import { z } from "zod";
import { headers } from "next/headers";

// Cache tenant ID more aggressively
export const getTenantId = cache(async (): Promise<number> => {
  const headersList = await headers();
  const host = headersList.get('host');

  if (!host) {
    throw new Error("Host header is missing");
  }

  // Strip port if present (e.g., "example.com:3000" -> "example.com")
  const cleanHost = host.split(':')[0];
  const parts = cleanHost.split('.');
  let tenantHostname: string | null = null;

  // Localhost handling – allow subdomain like "mytenant.localhost"
  if (cleanHost.includes('localhost')) {
    // e.g. ['mytenant', 'localhost']
    if (parts.length >= 2 && parts[0] !== 'localhost') {
      tenantHostname = parts[0];
    }
  } else {
    // Production handling – treat first part as subdomain if we have enough parts
    // e.g. tenant.example.com -> tenant
    if (parts.length > 2) {
      tenantHostname = parts[0];
    }
  }

  if (tenantHostname) {
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.hostname, tenantHostname),
    });
    if (tenant) {
      return tenant.id;
    }
    console.warn(`Tenant not found for hostname '${tenantHostname}'. Falling back to tenant 1.`);
    return 1;
  }

  // No subdomain detected – fallback to default tenant (id 1)
  return 1;
});


// Batch tenant ID retrieval for multiple operations
const withTenantContext = async <T>(operation: (tenantId: number) => Promise<T>): Promise<T> => {
  const tenantId = await getTenantId();
  return operation(tenantId);
};

export const getTenantDetails = cache(async () => {
  return withTenantContext(async (tenantId) => {
    const result = await db
      .select()
      .from(tenants)
      .leftJoin(plans, eq(tenants.planId, plans.id))
      .where(eq(tenants.id, tenantId))
      .get();

    if (!result) return undefined;

    return {
      ...result.tenants,
      plan: result.plans,
    };
  });
});

export const getTenantStripeAccountId = cache(async () => {
  const tenant = await getTenantDetails();
  return tenant?.stripeAccountId;
});

export const getUserTenants = cache(async (userId: string) => {
  const results = await db
    .select()
    .from(tenants)
    .leftJoin(plans, eq(tenants.planId, plans.id))
    .where(eq(tenants.authId, userId));

  return results.map(r => ({
    ...r.tenants,
    plan: r.plans,
  }));
});

export const allBanners = cache(async () => {
  return withTenantContext(async (tenantId) => {
    return await db
      .select()
      .from(banners)
      .innerJoin(images, eq(banners.image_id, images.id))
      .where(and(
        eq(banners.isActive, true),
        eq(banners.tenantId, tenantId),
        eq(images.tenantId, tenantId)
      ))
      .orderBy(banners.displayOrder);
  });
});

export const getAddresses = cache(async (addressID: number): Promise<Addresses> => {
  const tenantId = await getTenantId();
  if (tenantId === null) {
    throw new Error("Tenant context is required to fetch an address.");
  }

  const address = await db.query.addresses.findFirst({
    where: and(eq(addresses.id, addressID), eq(addresses.tenantId, tenantId)),
  });

  if (!address) {
    throw new Error(`Address with ID ${addressID} not found.`);
  }

  const parsedAddress = AddressSchema.safeParse(address);
  if (!parsedAddress.success) {
    console.error("Zod validation failed for getAddresses:", parsedAddress.error);
    throw new Error(`Invalid data format for address with ID ${addressID}.`);
  }

  return parsedAddress.data;
});

export const getMultipleAddresses = cache(async (addressIDs: number[]): Promise<Addresses[]> => {
  const tenantId = await getTenantId();

  if (addressIDs.length === 0) {
    return [];
  }

  const addressesData = await db.query.addresses.findMany({
    where: and(inArray(addresses.id, addressIDs), eq(addresses.tenantId, tenantId)),
  });

  const parsedAddresses = z.array(AddressSchema).safeParse(addressesData);

  if (!parsedAddresses.success) {
    console.error("Zod validation failed for getMultipleAddresses:", parsedAddresses.error);
    return []; // Return empty array on validation failure
  }

  return parsedAddresses.data;
});

export const getSpecItem = cache(async (productID: number): Promise<SpecificItem> => {
  const tenantId = await getTenantId();
  if (tenantId === null) {
    throw new Error("Tenant context is required to fetch a specific item.");
  }

  const item = await db.query.specificItem.findFirst({
    where: and(eq(specificItem.id, productID), eq(specificItem.tenantId, tenantId)),
  });

  if (!item) {
    throw new Error(`Specific item with ID ${productID} not found.`);
  }

  const parsedItem = SpecificItemSchema.safeParse(item);
  if (!parsedItem.success) {
    console.error("Zod validation failed for getSpecItem:", parsedItem.error);
    throw new Error(`Invalid data format for specific item with ID ${productID}.`);
  }

  return parsedItem.data;
});


export const getOrderItems = cache(async (orderID: number) => {
  const orderItem = await db.query.orderItems.findMany({
    where: eq(orderItems.orderId, orderID),
  });
  if (!orderItem) {
    throw new Error("Failed to fetch items");
  }
  return orderItem;
});

export const getOrders = cache(async (status?: string) => {
  return withTenantContext(async (tenantId) => {
    const whereConditions = status
      ? and(eq(orders.orderStatus, status), eq(orders.tenantId, tenantId))
      : eq(orders.tenantId, tenantId);

    const ordersList = await db.select().from(orders).where(whereConditions);

    if (!ordersList.length) {
      throw new Error("Failed to fetch orders.");
    }
    return ordersList;
  });
});

export const getOrderWithItems = cache(async (orderID: number) => {
  return withTenantContext(async (tenantId) => {
    const [order, items] = await Promise.all([
      db.query.orders.findFirst({
        where: and(eq(orders.id, orderID), eq(orders.tenantId, tenantId)),
      }),
      db.query.orderItems.findMany({
        where: eq(orderItems.orderId, orderID),
      })
    ]);

    if (!order) {
      throw new Error("Order not found");
    }

    return { order, items: items };
  });
});


export const getCustomerOrders = cache(async (ID: number) => {
  return withTenantContext(async (tenantId) => {
    const customerOrders = await db.select()
      .from(orders)
      .where(and(eq(orders.customerId, ID), eq(orders.tenantId, tenantId)));

    if (!customerOrders.length) {
      throw new Error("Failed to fetch orders.");
    }
    return customerOrders;
  });
});

export const getShippedOrders = cache(async () => {
  const order = await db
    .select()
    .from(orders)
    .where(eq(orders.orderStatus, "Your order has been shipped."));
  if (!order) {
    throw new Error("Failed to fetch orders.");
  }
  return order;
});
export const getProduct = cache(async (itemId: number) => {
  return withTenantContext(async (tenantId) => {
    const product = await db.query.productCatalouge.findFirst({
      where: and(eq(productCatalouge.id, itemId), eq(productCatalouge.tenantId, tenantId)),
    });

    if (!product) {
      throw new Error(`Product with ID ${itemId} not found.`);
    }

    const parsed = Product.safeParse(product);
    if (!parsed.success) {
      throw new Error(`Invalid data for product ID ${itemId}: ${parsed.error.message}`);
    }

    return parsed.data;
  });
});

export const getUserID = cache(async (ID: string) => {
  return withTenantContext(async (tenantId) => {
    const user = await db.query.customers.findFirst({
      where: and(eq(customers.authId, ID), eq(customers.tenantId, tenantId)),
    });

    const parsedUser = Customer.parse(user);
    if (!parsedUser) {
      throw new Error("User not found");
    }
    return parsedUser.id;
  });
});

export const getColourTable = cache(async () => {
  return withTenantContext(async (tenantId) => {
    return await db.select().from(colour).where(eq(colour.tenantId, tenantId));
  });
});

export const getImage = cache(async (imageID: number) => {
  return withTenantContext(async (tenantId) => {
    const image = await db.query.images.findFirst({
      where: and(eq(images.id, imageID), eq(images.tenantId, tenantId)),
      with: { product: true },
    });

    if (!image) {
      throw new Error(`Image with ID ${imageID} not found`);
    }

    const parsed = Image.safeParse(image);
    if (!parsed.success) {
      console.error("Invalid image data:", parsed.error);
      throw new Error(`Invalid image data for ID ${imageID}`);
    }

    return parsed.data;
  });
});

export const getImages = cache(async (imageType: string) => {
  return withTenantContext(async (tenantId) => {
    return await db.select()
      .from(images)
      .where(and(eq(images.type, imageType), eq(images.tenantId, tenantId)))
      .leftJoin(productCatalouge, eq(images.productId, productCatalouge.id));
  });
});

export const getProductGallery = cache(async (productId: number) => {
  return withTenantContext(async (tenantId) => {
    const associatedImages = await db.query.images.findMany({
      where: and(eq(images.productId, productId), eq(images.tenantId, tenantId)),
    });

    return associatedImages.map((img) => ({
      id: img.id,
      url: img.url,
      name: img.name,
    }));
  });
});

export const getSizeRibbonChart = cache(async (shopBy: string) => {
  const emptyChart = { sizes: [], ribbons: [] };

  let data;
  try {
    const tenantId = await getTenantId();
    if (tenantId === null) {
      console.warn("getSizeRibbonChart: Tenant ID is null. Returning empty data.");
      return emptyChart;
    }

    switch (shopBy) {
      case "mens":
        data = {
          sizes: await db.select().from(mensSizes).where(eq(mensSizes.tenantId, tenantId)),
          ribbons: [],
        };
        break;
      case "womens":
        data = {
          sizes: await db.select().from(womansSizes).where(eq(womansSizes.tenantId, tenantId)),
          ribbons: await db.select().from(ribbon).where(eq(ribbon.tenantId, tenantId)),
        };
        break;
      case "kids":
        data = {
          sizes: await db.select().from(kidsSizes).where(eq(kidsSizes.tenantId, tenantId)),
          ribbons: await db.select().from(ribbon).where(eq(ribbon.tenantId, tenantId)),
        };
        break;
      default:
        console.warn(`getSizeRibbonChart: Unknown 'shopBy' value: '${shopBy}'.`);
        data = emptyChart;
        break;
    }
  } catch (error) {
    console.error("Error fetching data in getSizeRibbonChart:", error);
    return emptyChart;
  }

  const parsedData = SizeRibbonChartSchema.safeParse(data);

  if (!parsedData.success) {
    console.error("Zod validation failed in getSizeRibbonChart:", parsedData.error);
    return emptyChart;
  }

  return parsedData.data;
});

export const getAllProducts = cache(async () => {
  return withTenantContext(async (tenantId) => {
    try {
      return await db.select().from(productCatalouge).where(eq(productCatalouge.tenantId, tenantId));
    } catch (error) {
      throw new Error("Failed to fetch data");
    }
  });
});

export const getAllImages = cache(async () => {
  return withTenantContext(async (tenantId) => {
    const rawImages = await db.query.images.findMany({
      where: eq(images.tenantId, tenantId)
    });

    const parsedImages = z.array(Image).safeParse(rawImages);

    if (!parsedImages.success) {
      console.error("Invalid image data fetched by getAllImages:", parsedImages.error);
      return [];
    }

    return parsedImages.data;
  });
});
