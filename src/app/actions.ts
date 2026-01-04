"use server"
import { stripe } from '@/lib/stripe'
import { checkRole } from "@/app/utils"
import { clerkClient } from '@clerk/nextjs/server'
import { customers, tenants, plans } from '@/db/schema';
import { db } from "@/db/index";
import { eq, and, inArray } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { createTenantSchema } from '@/app/zod';

export async function createUserFromWebhook(authId: string, email: string | null, name: string | null) {
	const existingUser = await db.query.customers.findFirst({
		where: eq(customers.authId, authId),
	});

	if (!existingUser) {
		await db.insert(customers).values({
			authId: authId,
			email: email,
			authName: name,
			tenantId: null, // Explicitly set to null
		});
	}
}

export async function setRole(formData: FormData) {
	const client = await clerkClient()
	if (!checkRole("admin")) {
		return { message: "Not Authorized" };
	}
	try {
		const res = await client.users.updateUser(formData.get('id') as string, {
			publicMetadata: { role: formData.get('role') },
		})
		return { message: res.publicMetadata }
	} catch (err) {
		return { message: err }
	}
}

export async function createTenant(prevState: any, formData: FormData) {
	const { userId } = await auth(); // This is the authId
	if (!userId) {
		return {
			message: "You must be logged in to create a store.",
			errors: {},
		};
	}

	const parsed = createTenantSchema.safeParse({
		name: formData.get("name"),
	});

	if (!parsed.success) {
		return {
			message: "Invalid form data.",
			errors: parsed.error.flatten().fieldErrors,
		};
	}

	// Check Store Limits
	const userTenants = await db.select().from(tenants).where(eq(tenants.authId, userId));

	// Get plan details for all user tenants
	const planIds = userTenants.map(t => t.planId);
	let userPlans: any[] = [];
	if (planIds.length > 0) {
		userPlans = await db.select().from(plans).where(inArray(plans.id, planIds));
	}

	// Determine effective plan (highest tier among existing stores)
	// Hierarchy: pro > essential > taste
	let effectivePlan = 'taste';
	let storeLimit = 1; // Default for Taste

	const hasPro = userPlans.some(p => p.name === 'pro');
	const hasEssential = userPlans.some(p => p.name === 'essential');

	if (hasPro) {
		effectivePlan = 'pro';
		storeLimit = 5;
	} else if (hasEssential) {
		effectivePlan = 'essential';
		storeLimit = 3;
	}

	if (userTenants.length >= storeLimit) {
		return {
			message: `You have reached the store limit for your ${effectivePlan} plan. Please upgrade to create more stores.`,
			errors: {},
		};
	}

	const tenantName = parsed.data.name;

	let newTenantId: number;

	try {
		const existingTenant = await db.query.tenants.findFirst({
			where: eq(tenants.hostname, tenantName),
		});

		if (existingTenant) {
			return {
				message: "This store name is already taken.",
				errors: { name: ["This name is unavailable."] },
			};
		}

		// Ensure 'taste' plan exists
		let tastePlan = await db.query.plans.findFirst({
			where: eq(plans.name, 'taste'),
		});

		if (!tastePlan) {
			// Seed default plans if they don't exist
			const insertedPlans = await db.insert(plans).values([
				{ name: 'taste', productLimit: 5, storeLimit: 1, applicationFeePercent: 2.5, applicationFeeFixed: 20, showAds: true },
				{ name: 'essential', productLimit: 50, storeLimit: 3, applicationFeePercent: 1.5, applicationFeeFixed: 20, showAds: false },
				{ name: 'pro', productLimit: 1000, storeLimit: 5, applicationFeePercent: 0.5, applicationFeeFixed: 20, showAds: false },
			]).returning();
			tastePlan = insertedPlans.find(p => p.name === 'taste');
		}

		if (!tastePlan) throw new Error("Failed to retrieve or create default plan.");

		// Insert the new tenant and get its ID
		const newTenants = await db.insert(tenants).values({
			name: tenantName,
			hostname: tenantName,
			authId: userId,
			planId: tastePlan.id,
		}).returning({ id: tenants.id });

		newTenantId = newTenants[0].id;

	} catch (e) {
		console.error("Failed to create tenant or associate user:", e);
		return {
			message: "Failed to create store. Please try again.",
			errors: {},
		};
	}

	// Redirect to the new tenant's dashboard
	const newUrl = `http://${tenantName}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'}/dashboard`;

	try {
		const user = await (await clerkClient()).users.getUser(userId);
		const email = user.emailAddresses[0]?.emailAddress;

		// Create Stripe account for the new tenant
		const account = await stripe.accounts.create({
			type: "express",
			country: "GB", // Defaulting to GB as per currency 'gbp' usage elsewhere
			email: email,
			capabilities: {
				card_payments: { requested: true },
				transfers: { requested: true },
			},
		});

		// Update tenant with Stripe Account ID
		await db.update(tenants)
			.set({ stripeAccountId: account.id })
			.where(eq(tenants.id, newTenantId));

		// Create Account Link for onboarding
		const accountLink = await stripe.accountLinks.create({
			account: account.id,
			refresh_url: newUrl,
			return_url: newUrl,
			type: "account_onboarding",
		});

		// Redirect to Stripe Onboarding
		redirect(accountLink.url);
	} catch (error) {
		console.error("Error creating Stripe account or link:", error);
		// If Stripe fails, we still redirect to dashboard, but they might need to connect later
		// Ideally we should handle this better, but for now ensuring they get to their dashboard is key
		redirect(newUrl);
	}
}

export async function createSubscriptionCheckout(formData: FormData) {
	const plan = formData.get('plan') as string;
	const tenantId = parseInt(formData.get('tenantId') as string);

	const { userId } = await auth();
	if (!userId) return;

	// Define Plan Details
	let priceAmount = 0;
	let productName = '';

	if (plan === 'essential') {
		priceAmount = 1500; // £15.00
		productName = 'Essential Plan Subscription';
	} else if (plan === 'pro') {
		priceAmount = 3000; // £30.00
		productName = 'Pro Plan Subscription';
	} else {
		return;
	}

	// Create Stripe Checkout Session for Subscription
	const session = await stripe.checkout.sessions.create({
		mode: 'subscription',
		payment_method_types: ['card'],
		line_items: [
			{
				price_data: {
					currency: 'gbp',
					product_data: {
						name: productName,
					},
					unit_amount: priceAmount,
					recurring: {
						interval: 'month',
					},
				},
				quantity: 1,
			},
		],
		metadata: {
			tenantId: tenantId.toString(),
			plan: plan,
			userId: userId,
		},
		success_url: `${process.env.NEXT_PUBLIC_ROOT_DOMAIN}/dashboard?subscription=success`,
		cancel_url: `${process.env.NEXT_PUBLIC_ROOT_DOMAIN}/subscription?canceled=true`,
	});

	if (session.url) {
		redirect(session.url);
	}
}
