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
    users,
    orders,
    orderItems,
    addresses,
    specificItem,
    tenants,
    banners,
} from "@/db/schema";
import { db } from "@/db/index";
import { eq, and, inArray } from "drizzle-orm";
import { Addresses, SpecificItem, Roles} from "@/app/types";
import { User, Product, Image } from "@/app/zod";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { headers } from "next/headers";

// Cache tenant ID more aggressively
export const getTenantId = cache(async (): Promise<number> => {
  const headersList = await headers();
  const host = headersList.get('host');
  
  if (!host) {
    throw new Error('Host header not found');
  }

  const tenantName = host.split('.')[0];
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.hostname, tenantName),
  });

  if (!tenant) {
    throw new Error(`Tenant not found for hostname: ${tenantName}`);
  }

  return tenant.id;
});


// Batch tenant ID retrieval for multiple operations
const withTenantContext = async <T>(operation: (tenantId: number) => Promise<T>): Promise<T> => {
  const tenantId = await getTenantId();
  return operation(tenantId);
};

export const getTenantStripeAccountId = cache(async () => {
  return withTenantContext(async (tenantId) => {
    const tenant = await db.query.tenants.findFirst({
      where: eq(tenants.id, tenantId),
    });
    return tenant?.stripeAccountId;
  });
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

export const checkRole = async (role: Roles) => {
  const { sessionClaims } = await auth();
  return sessionClaims?.metadata.role === role;
};

export const authManage = cache(async (email: string | null = null, name: string | null = null, authId: string) => {
  return withTenantContext(async (tenantId) => {
    const existingUser = await db
      .select()
      .from(users)
      .where(and(eq(users.authId, authId), eq(users.tenantId, tenantId)))
      .limit(1);

    if (existingUser.length === 0) {
      await db.insert(users).values({
        email: email,
        authId: authId,
        authName: name,
        tenantId: tenantId,
      });
    }
  });
});

// Batch operations for better performance
export const getAddresses = cache(async (addressID: number): Promise<Addresses> => {
  return withTenantContext(async (tenantId) => {
    const address = await db.query.addresses.findFirst({
      where: and(eq(addresses.id, addressID), eq(addresses.tenantId, tenantId)),
    });
    
    if (!address) {
      throw new Error(`Failed to fetch address`);
    }
    return address;
  });
});

export const getMultipleAddresses = cache(async (addressIDs: number[]): Promise<Addresses[]> => {
  return withTenantContext(async (tenantId) => {
    return await db.query.addresses.findMany({
      where: and(inArray(addresses.id, addressIDs), eq(addresses.tenantId, tenantId)),
    });
  });
});

export const getSpecItem = cache(async (productID: number): Promise<SpecificItem> => {
  return withTenantContext(async (tenantId) => {
    const item = await db.query.specificItem.findFirst({
      where: and(eq(specificItem.id, productID), eq(specificItem.tenantId, tenantId)),
    });
    
    if (!item) {
      throw new Error(`Failed to fetch product`);
    }
    return item;
  });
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
      .where(and(eq(orders.userId, ID), eq(orders.tenantId, tenantId)));
    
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
    const user = await db.query.users.findFirst({
      where: and(eq(users.authId, ID), eq(users.tenantId, tenantId)),
    });
    
    const parsedUser = User.parse(user);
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
      return null;
    }

    const parsed = Image.safeParse(image);
    if (!parsed.success) {
      console.error("Invalid image data:", parsed.error);
      return null;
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
  return withTenantContext(async (tenantId) => {
    switch (shopBy) {
      case "mens":
        return {
          sizes: await db.select().from(mensSizes).where(eq(mensSizes.tenantId, tenantId)),
          ribbons: [],
        };
      case "womens":
        return {
          sizes: await db.select().from(womansSizes).where(eq(womansSizes.tenantId, tenantId)),
          ribbons: await db.select().from(ribbon).where(eq(ribbon.tenantId, tenantId)),
        };
      case "kids":
        return {
          sizes: await db.select().from(kidsSizes).where(eq(kidsSizes.tenantId, tenantId)),
          ribbons: await db.select().from(ribbon).where(eq(ribbon.tenantId, tenantId)),
        };
      default:
        throw new Error(`Unknown 'shopBy' value: '${shopBy}'. Cannot determine size and ribbon chart data.`);
    }
  });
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
