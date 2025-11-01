"use server";
import { cache } from "react";
import {
    productCatalouge,
    banners,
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
} from "@/db/schema";
import { db } from "@/db/index";
import { eq, or } from "drizzle-orm";
import {
    Size,
    Ribbon,
    Orders,
    Addresses,
    OrderItems,
    SpecificItem,
    OrderStat,
    ImageProductRelation,
    Banners,
} from "@/app/types";
import { User, Product, Image } from "@/app/zod";
import { z } from "zod";
import { Roles } from "@/types/globals";
import { auth } from "@clerk/nextjs/server";

export const allBanners = cache(async () => {
    const tenantId = await getTenantId();
    if (!tenantId) {
        return [];
    }
    const result = await db
        .select({
            bannerId: banners.bannerId,
            name: banners.name,
            description: banners.description,
            linkUrl: banners.linkUrl,
            imageUrl: images.url,
        })
        .from(banners)
        .leftJoin(images, eq(banners.image_id, images.id))
        .where(eq(banners.isActive, true))
        .where(eq(banners.tenantId, tenantId))
        .orderBy(banners.displayOrder);

    return result;
});

import { headers } from "next/headers";

async function getTenantId() {
    const host = headers().get("host");
    const tenant = await db.select().from(tenants).where(eq(tenants.hostname, host!));
    return tenant[0]?.id;
}

export const getAllProducts = cache(async () => {
    const tenantId = await getTenantId();
    if (!tenantId) {
        return [];
    }
    const result = await db.select().from(productCatalouge).where(eq(productCatalouge.tenantId, tenantId));
    return result;
});

export const getColourTable = cache(async () => {
    const tenantId = await getTenantId();
    if (!tenantId) {
        return [];
    }
    const result = await db.select().from(colour).where(eq(colour.tenantId, tenantId));
    return result;
});

export const getProduct = cache(async (id: number) => {
    const tenantId = await getTenantId();
    if (!tenantId) {
        return null;
    }
    const result = await db.select().from(productCatalouge).where(eq(productCatalouge.id, id)).where(eq(productCatalouge.tenantId, tenantId));
    return result[0]; // Assuming id is unique and returns a single product
});

export const getProductGallery = cache(async (productId: number) => {
    const tenantId = await getTenantId();
    if (!tenantId) {
        return [];
    }
    const result = await db.select().from(images)
        .leftJoin(productCatalouge, eq(images.productId, productCatalouge.id))
        .where(eq(productCatalouge.tenantId, tenantId))
        .where(eq(images.productId, productId));
    return result;
});

export const getSizeRibbonChart = cache(async (shopBy: string) => {
    const tenantId = await getTenantId();
    if (!tenantId) {
        return { sizes: [], ribbons: [] };
    }

    let sizes;
    switch (shopBy) {
        case "mens":
            sizes = await db.select().from(mensSizes).where(eq(mensSizes.tenantId, tenantId));
            break;
        case "womens":
            sizes = await db.select().from(womansSizes).where(eq(womansSizes.tenantId, tenantId));
            break;
        case "kids":
            sizes = await db.select().from(kidsSizes).where(eq(kidsSizes.tenantId, tenantId));
            break;
        default:
            sizes = [];
            break;
    }

    const ribbons = await db.select().from(ribbon).where(eq(ribbon.tenantId, tenantId));

    return { sizes, ribbons };
});

export const checkRole = async (role: Roles) => {
    const { sessionClaims } = await auth();
    return sessionClaims?.metadata.role === role;
}
