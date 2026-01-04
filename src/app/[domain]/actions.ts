"use server"
import { revalidatePath } from 'next/cache'
import { cache } from 'react'
import { stripe } from '@/lib/stripe'
import { getTenantId } from "./utils"
import { productCatalouge, images, orders, customers, banners, specificItem, themes, tenants, plans } from '@/db/schema';
import { db } from "@/db/index";
import { eq, and, inArray } from 'drizzle-orm';

import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import crypto from "crypto"
import { Product } from "@/app/types"
import { Order, bannerInsertSchema, TenantSchema } from "@/app/zod";

export async function getStripeAccountStatus() {
	try {
		const tenantId = await getTenantId();

		const tenant = await db.query.tenants.findFirst({
			where: eq(tenants.id, tenantId),
		});

		const parsedTenant = TenantSchema.safeParse(tenant);

		if (!parsedTenant.success || !parsedTenant.data || !parsedTenant.data.stripeAccountId) {
			return { charges_enabled: false, details_submitted: false };
		}

		const account = await stripe.accounts.retrieve(parsedTenant.data.stripeAccountId);

		return {
			charges_enabled: account.charges_enabled,
			details_submitted: account.details_submitted
		};
	} catch (error) {
		console.error("Error getting Stripe account status:", error);
		return { charges_enabled: false, details_submitted: false };
	}
}


export async function createStripeAccountLink() {
	const tenantId = await getTenantId();

	const tenant = await db.query.tenants.findFirst({
		where: eq(tenants.id, tenantId),
	});

	if (!tenant) {
		throw new Error("Tenant not found");
	}

	if (tenant.stripeAccountId) {
		// If the tenant already has a Stripe account, create a login link
		const loginLink = await stripe.accounts.createLoginLink(
			tenant.stripeAccountId
		);
		return { url: loginLink.url };
	}

	// If the tenant does not have a Stripe account, create a new account and an onboarding link
	const account = await stripe.accounts.create({
		type: "express",
	});

	await db.update(tenants).set({ stripeAccountId: account.id }).where(eq(tenants.id, tenantId));

	const accountLink = await stripe.accountLinks.create({
		account: account.id,
		refresh_url: `${process.env.NEXT_PUBLIC_ROOT_DOMAIN}/dashboard`,
		return_url: `${process.env.NEXT_PUBLIC_ROOT_DOMAIN}/dashboard`,
		type: "account_onboarding",
	});

	return { url: accountLink.url };
}


async function deleteImageFromS3(imageUrl: string) {
	const key = imageUrl.split('/').pop();
	if (!key) {
		console.error("Invalid image URL for S3 deletion:", imageUrl);
		return;
	}
	const deleteParams = {
		Bucket: process.env.AWS_BUCKET_NAME!,
		Key: key,
	};
	try {
		await s3Client.send(new DeleteObjectCommand(deleteParams));
		console.log(`Successfully deleted ${key} from S3.`);
	} catch (error) {
		console.error(`Error deleting ${key} from S3:`, error);
		throw error;
	}
}

export async function deleteProductFromCatalogue(id: number) {
	'use server';
	try {
		const tenantId = await getTenantId();

		const product = await db.query.productCatalouge.findFirst({
			where: and(eq(productCatalouge.id, id), eq(productCatalouge.tenantId, tenantId)),
		});

		if (!product) {
			throw new Error('Product not found');
		}

		const hasOrders = await db.query.specificItem.findFirst({
			where: and(eq(specificItem.productId, id), eq(specificItem.tenantId, tenantId)),
		});

		if (hasOrders) {

			await db
				.update(productCatalouge)
				.set({ inUse: false })
				.where(and(eq(productCatalouge.id, id), eq(productCatalouge.tenantId, tenantId)));

			revalidatePath('/dashboard');
			return;
		}

		const associatedImages = await db
			.select()
			.from(images)
			.where(and(eq(images.productId, id), eq(images.tenantId, tenantId)));

		await Promise.allSettled(
			associatedImages.map(image => deleteImageFromS3(image.url))
		);

		await db.delete(images).where(and(eq(images.productId, id), eq(images.tenantId, tenantId)));
		await db.delete(specificItem).where(and(eq(specificItem.productId, id), eq(specificItem.tenantId, tenantId)));
		await db.delete(productCatalouge).where(and(eq(productCatalouge.id, id), eq(productCatalouge.tenantId, tenantId)));

		revalidatePath('/dashboard');
	} catch (error) {
		console.error('Error deleting product:', error);
		throw error;
	}
}

export const getAllProducts = cache(async (): Promise<Product[]> => {
	try {
		const tenantId = await getTenantId();
		const results: Product[] = await db.select().from(productCatalouge).where(and(eq(productCatalouge.inUse, true), eq(productCatalouge.tenantId, tenantId)));
		return results;
	} catch (error) {
		console.error('Error fetching products:', error);
		throw new Error('Failed to fetch data');
	}
});


export async function orderStatus(orderID: number) {
	const tenantId = await getTenantId();
	const order = await db.select().from(orders).where(and(eq(orders.id, orderID), eq(orders.tenantId, tenantId)));
	const parsedOrder = Order.parse(order);
	return parsedOrder.orderStatus;
}

export async function updateOrderStatus(orderID: number) {
	const tenantId = await getTenantId();
	const order = await db.query.orders.findFirst({
		where: and(eq(orders.id, orderID), eq(orders.tenantId, tenantId))
	})
	const parsedOrder = Order.parse(order)
	if (parsedOrder.orderStatus == "Your order has been shipped.") {
		await db.update(orders).set({ orderStatus: "Your order has been received." })
			.where(and(eq(orders.id, orderID), eq(orders.tenantId, tenantId)))
	}
	else {
		await db.update(orders).set({ orderStatus: "Your order has been shipped." })
			.where(and(eq(orders.id, orderID), eq(orders.tenantId, tenantId)))
	}
}

/*
export async function updateProduct(productId: number, formData: FormData) {
		const name = formData.get('name') as string;
		const price = parseFloat(formData.get('price') as string);
		const shopBy = formData.get('shopBy') as string;
		const mainImageId = parseInt(formData.get('image') as string);
	const imageIds = formData.getAll('imageIds') as string[];

		try {
				const currentProduct = await db.query.productCatalouge.findFirst({
						where: eq(productCatalouge.id, productId),
				});

				if (!currentProduct) {
						throw new Error('Product not found');
				}

				// Update Stripe price
				const oldPrice = await stripe.prices.retrieve(currentProduct.priceId);
				const newStripePrice = await stripe.prices.create({
						unit_amount: Math.round(price * 100),
						currency: 'gbp',
						product: oldPrice.product as string,
				});
				await stripe.prices.update(currentProduct.priceId, { active: false });
	  
				// Get the new main image URL
				const mainImage = await db.query.images.findFirst({
						where: eq(images.id, mainImageId),
				});

				if (!mainImage) {
						throw new Error('Main image not found');
				}

				// Update product details
				await db.update(productCatalouge).set({
						name,
						price,
						shopBy,
						priceId: newStripePrice.id,
						image: mainImage.url,
				}).where(eq(productCatalouge.id, productId));

				// Update image associations
				await db.update(images).set({ productId: null }).where(eq(images.productId, productId));
				if (imageIds.length > 0) {
						await db.update(images).set({ productId: productId }).where(inArray(images.id, imageIds.map(id => parseInt(id))));
				}

				revalidatePath(`/dashboard/crud/${productId}`);
		} catch (error) {
				console.error('Error updating product:', error);
		}
}
*/

export async function updateProduct(productId: number, formData: FormData) {
	try {
		const image = formData.get('image') as File | string;
		let imageUrl: string;
		let imageId: number | undefined;

		if (image instanceof File) {
			const imageName = formData.get('imageName') as string;
			const imageType = formData.get('imageType') as string;
			const imageWidth = parseInt(formData.get('imageWidth') as string) || 0;
			const imageHeight = parseInt(formData.get('imageHeight') as string) || 0;

			if (!imageName || !imageType) {
				throw new Error('Missing image metadata');
			}

			const checksum = await computeSHA256(image);
			const signedURLResult = await getSignedURL({
				fileSize: image.size,
				fileType: image.type,
				checksum,
				name: imageName,
				type: imageType,
				width: imageWidth,
				height: imageHeight,
				productId: productId,
			});

			if (signedURLResult.type === 'failure') {
				throw new Error(signedURLResult.failure);
			}

			const { url, id } = signedURLResult.success;
			imageUrl = url.split('?')[0];
			imageId = id;

			const uploadResponse = await fetch(url, {
				method: 'PUT',
				headers: { 'Content-Type': image.type },
				body: image,
			});

			if (!uploadResponse.ok) {
				await db.delete(images).where(eq(images.id, imageId));
				throw new Error('Failed to upload image to S3');
			}
		} else if (typeof image === 'string') {
			imageUrl = image;
		} else {
			const currentProduct = await db.query.productCatalouge.findFirst({
				where: eq(productCatalouge.id, productId),
			});

			if (!currentProduct) {
				throw new Error('Product not found');
			} else {
				imageUrl = currentProduct.image
			}
		}

		const name = formData.get('name') as string;
		const price = parseFloat(formData.get('price') as string);
		const shopBy = formData.get('shopBy') as string;
		const inUse = formData.get('inUse') === 'on';

		if (price) {
			const currentProduct = await db.query.productCatalouge.findFirst({
				where: eq(productCatalouge.id, productId),
			});

			if (!currentProduct) {
				throw new Error('Product not found');
			}

			if (price !== currentProduct.price) {
				const oldPrice = await stripe.prices.retrieve(currentProduct.price_id);
				const newStripePrice = await stripe.prices.create({
					unit_amount: Math.round(price * 100),
					currency: 'gbp',
					product: oldPrice.product as string,
				});
				await stripe.prices.update(currentProduct.price_id, { active: false });

				await db.update(productCatalouge).set({
					price_id: newStripePrice.id,
					price: price,
					name: name,
					shopBy: shopBy,
					image: imageUrl,
					inUse: inUse,
				}).where(eq(productCatalouge.id, productId));
			}
		}
		/*
				const imageIds = formData.getAll('imageIds') as string[];
				if (imageIds.length > 0) {
						await db.update(images).set({ productId: null }).where(eq(images.productId, productId));
						await db.update(images).set({ productId: productId }).where(inArray(images.id, imageIds.map(id => parseInt(id))));
				}

				const valuesToUpdate: { name?: string; shopBy?: string; image?: string } = {};
				if (name) valuesToUpdate.name = name;
				if (shopBy) valuesToUpdate.shopBy = shopBy;
				if (imageUrl) valuesToUpdate.image = imageUrl;

				if (Object.keys(valuesToUpdate).length > 0) {
						await db.update(productCatalouge).set(valuesToUpdate).where(eq(productCatalouge.id, productId));
				}
		 */
		revalidatePath(`/dashboard/crud/${productId}`);
	} catch (error) {
		console.error('Error updating product:', error);
		throw error;
	}
}




const s3Client = new S3Client({
	region: process.env.AWS_REGION!,
	credentials: {
		accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
		secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
	},
})

const allowedFileTypes = [
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/avif",
]

const maxFileSize = 1048576 * 50 // 5 MB

const generateFileName = (bytes = 32) => crypto.randomBytes(bytes).toString("hex")

type SignedURLResponse =
	| { type: 'success'; success: { url: string; id: number } }
	| { type: 'failure'; failure: string }

type GetSignedURLParams = {
	fileType: string
	fileSize: number
	checksum: string
	name: string
	type: string
	productId?: number | null
	tenantId?: number
	width: number
	height: number
}

export const getSignedURL = async ({
	fileType,
	fileSize,
	checksum,
	name,
	type,
	width,
	height,
	productId,
}: GetSignedURLParams): Promise<SignedURLResponse> => {
	if (!allowedFileTypes.includes(fileType)) {
		return { type: 'failure', failure: 'File type not allowed' };
	}

	if (fileSize > maxFileSize) {
		return { type: 'failure', failure: 'File size too large' };
	}

	const fileName = generateFileName();

	const putObjectCommand = new PutObjectCommand({
		Bucket: process.env.AWS_BUCKET_NAME!,
		Key: fileName,
		ContentType: fileType,
		ContentLength: fileSize,
		ChecksumSHA256: checksum,
	});

	const url = await getSignedUrl(s3Client, putObjectCommand, { expiresIn: 60 });

	const tenantId = await getTenantId();

	const results = await db
		.insert(images).values({
			url: url.split('?')[0],
			width,
			height,
			name,
			type,
			productId: productId || null,
			tenantId: tenantId,
		}).returning()

	if (!results || results.length === 0) {
		return { type: 'failure', failure: 'Failed to save image details in the database' };
	}

	return { type: 'success', success: { url, id: results[0].id } };
};

const computeSHA256 = async (file: File) => {
	const buffer = await file.arrayBuffer();
	const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

export async function createProductWithImage(formData: FormData) {
	try {
		// Extract common image data
		const imageName = formData.get('imageName') as string;
		const imageType = formData.get('imageType') as string;
		const imageWidth = parseInt(formData.get('imageWidth') as string) || 0;
		const imageHeight = parseInt(formData.get('imageHeight') as string) || 0;
		const imageFile = formData.get('image') as File;

		// Validate common required fields
		if (!imageName || !imageType || !imageFile) {
			throw new Error('Missing common image fields');
		}

		const tenantId = await getTenantId();

		// Step 1: Upload image first to get the URL
		const checksum = await computeSHA256(imageFile);

		const signedURLResult = await getSignedURL({
			fileSize: imageFile.size,
			fileType: imageFile.type,
			checksum,
			name: imageName,
			type: imageType,
			width: imageWidth,
			height: imageHeight,
			productId: null,
			tenantId: tenantId,
		});

		if (signedURLResult.type == 'failure') {
			throw new Error(signedURLResult.failure);
		}

		const { url, id: imageId } = signedURLResult.success;

		// Upload file to S3
		const uploadResponse = await fetch(url, {
			method: 'PUT',
			headers: { 'Content-Type': imageFile.type },
			body: imageFile,
		});

		if (!uploadResponse.ok) {
			// Clean up the image record if upload fails
			await db.delete(images).where(eq(images.id, imageId));
			throw new Error('Failed to upload image to S3');
		}

		// Get the clean S3 URL (without query parameters)
		const imageUrl = url.split('?')[0];

		// Conditional logic based on imageType
		if (imageType === 'product-main') {
			const name = formData.get('name') as string;
			const price = parseFloat(formData.get('price') as string);
			const shopBy = formData.get('shopBy') as string;
			const inUse = formData.get('inUse') === 'on';

			if (!name || !price || !shopBy) {
				throw new Error('Missing product details for product-main image');
			}

			// Create Stripe product and price
			const stripeProduct = await stripe.products.create({
				name: name,
			});

			const stripePrice = await stripe.prices.create({
				currency: 'gbp',
				unit_amount: Math.round(price * 100),
				product: stripeProduct.id,
			});

			// Create product with the image URL
			const productResults = await db.insert(productCatalouge).values({
				name,
				price,
				shopBy,
				image: imageUrl,
				price_id: stripePrice.id,
				inUse: inUse,
				tenantId: tenantId,
			}).returning();

			const product = productResults[0];

			// Update the image record with the product ID
			await db.update(images)
				.set({ productId: product.id })
				.where(and(eq(images.id, imageId), eq(images.tenantId, tenantId)));

		} else if (imageType === 'product-secondary') {
			// For secondary images, you might want to link them to an existing product.
			// This would require passing a productId from the form.
			// For now, just the image is saved.

		} else if (['banner-product', 'banner-promotional', 'banner-hero'].includes(imageType)) {
			const bannerName = formData.get('bannerName') as string;
			const bannerLink = formData.get('bannerLink') as string;
			const bannerDescription = formData.get('bannerDescription') as string;
			const isActive = formData.get('isActive') === 'on';
			const startDate = formData.get('startDate') as Date | null;
			const endDate = formData.get('endDate') as Date | null;

			if (!bannerName) {
				throw new Error('Missing banner name for banner image');
			}

			// Zod's safeParse is correct
			const parsedBannerData = bannerInsertSchema.safeParse({
				imageId: imageId,
				type: imageType,
				linkUrl: bannerLink || null,
				startDate: startDate || null,
				endDate: endDate || null,
				isActive: isActive,
				tenantId: tenantId,
			});

			// Check if the parsing was successful
			if (!parsedBannerData.success) {
				throw new Error('Invalid banner data provided');
			}

			// Await the insert, but pass the .data property from the safeParse result
			await db.insert(banners).values(parsedBannerData.data);
		} else {
			throw new Error('Unknown image type provided');
		}

		// Revalidate any relevant paths
		revalidatePath('/dashboard');

	} catch (error) {
		console.error('Error processing image upload:', error);
		throw error;
	}
}

export async function createTheme(name: string, properties: string) {
	try {
		const tenantId = await getTenantId();
		await db.insert(themes).values({
			name,
			properties,
			tenantId: tenantId,
		});
		revalidatePath('/dashboard/themes');
		return { message: 'Theme created successfully' };
	} catch (error) {
		console.error('Error creating theme:', error);
		return { message: 'Failed to create theme' };
	}
}

export async function getThemes() {
	try {
		const tenantId = await getTenantId();
		const allThemes = await db.select().from(themes).where(eq(themes.tenantId, tenantId));
		return allThemes;
	} catch (error) {
		console.error('Error fetching themes:', error);
		return [];
	}
}

export async function updateTheme(id: number, name: string, properties: string) {
	try {
		const tenantId = await getTenantId();
		await db.update(themes).set({
			name,
			properties,
		}).where(and(eq(themes.id, id), eq(themes.tenantId, tenantId)));
		revalidatePath('/dashboard/themes');
		return { message: 'Theme updated successfully' };
	} catch (error) {
		console.error('Error updating theme:', error);
		return { message: 'Failed to update theme' };
	}
}

export async function deleteTheme(id: number) {
	try {
		const tenantId = await getTenantId();
		await db.delete(themes).where(and(eq(themes.id, id), eq(themes.tenantId, tenantId)));
		revalidatePath('/dashboard/themes');
		return { message: 'Theme deleted successfully' };
	} catch (error) {
		console.error('Error deleting theme:', error);
		return { message: 'Failed to delete theme' };
	}
}

export async function setActiveTheme(id: number) {
	try {
		const tenantId = await getTenantId();
		// Deactivate all other themes for this tenant
		await db.update(themes).set({ isActive: false }).where(eq(themes.tenantId, tenantId));
		// Activate the selected theme
		await db.update(themes).set({ isActive: true }).where(and(eq(themes.id, id), eq(themes.tenantId, tenantId)));
		revalidatePath('/');
		return { message: 'Theme activated successfully' };
	} catch (error) {
		console.error('Error activating theme:', error);
		return { message: 'Failed to activate theme' };
	}
}

export async function duplicateProduct(productId: number) {
	try {
		const tenantId = await getTenantId();

		const original = await db.query.productCatalouge.findFirst({
			where: and(eq(productCatalouge.id, productId), eq(productCatalouge.tenantId, tenantId))
		});

		if (!original) {
			throw new Error("Product not found");
		}

		// 2. Create new Stripe product & price
		const stripeProduct = await stripe.products.create({
			name: original.name,
		});

		const stripePrice = await stripe.prices.create({
			currency: 'gbp',
			unit_amount: Math.round(original.price * 100),
			product: stripeProduct.id,
		});

		// 3. Insert new product
		// We exclude id to let DB generate it
		const { id, ...productData } = original;

		const [newProduct] = await db.insert(productCatalouge).values({
			...productData,
			name: original.name,
			price_id: stripePrice.id,
			inUse: false, // Start hidden
			tenantId,
		}).returning();

		// 4. Duplicate associated images
		const associatedImages = await db.select().from(images).where(and(eq(images.productId, productId), eq(images.tenantId, tenantId)));

		if (associatedImages.length > 0) {
			await Promise.all(associatedImages.map(img => {
				const { id: imgId, ...imgData } = img;
				return db.insert(images).values({
					...imgData,
					productId: newProduct.id,
					tenantId
				});
			}));
		}

		revalidatePath('/dashboard');
		return { message: 'Product duplicated successfully' };
	} catch (error) {
		console.error('Error duplicating product:', error);
		return { message: 'Failed to duplicate product' };
	}
}
