import { redirect } from "next/navigation";
import { createSubscriptionCheckout } from "@business-logic/actions";
import { getUserTenants } from "@business-logic/domainUtils";
import { getAuthenticatedUser } from "@business-logic/utils";

export default async function SubscriptionPage() {
    const userId = await getAuthenticatedUser();
    if (!userId) redirect("/");

    const userTenants = await getUserTenants(userId);

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center">
                    <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                        Upgrade your Store
                    </h2>
                    <p className="mt-4 text-lg text-gray-500">
                        Choose a plan that fits your needs.
                    </p>
                </div>

                <div className="mt-12 space-y-12 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-x-8">
                    {/* Taste Plan (Free) */}
                    <div className="relative p-8 bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col">
                        <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-900">Taste</h3>
                            <p className="mt-4 flex items-baseline text-gray-900">
                                <span className="text-5xl font-extrabold tracking-tight">£0</span>
                                <span className="ml-1 text-xl font-semibold text-gray-500">/month</span>
                            </p>
                            <p className="mt-6 text-gray-500">Perfect for trying out the platform.</p>
                            <ul role="list" className="mt-6 space-y-6">
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> 1 Store</li>
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> 5 Products</li>
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> 2.5% + 20p Transaction Fee</li>
                            </ul>
                        </div>
                    </div>

                    {/* Essential Plan */}
                    <div className="relative p-8 bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col">
                        <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-900">Essential</h3>
                            <p className="mt-4 flex items-baseline text-gray-900">
                                <span className="text-5xl font-extrabold tracking-tight">£15</span>
                                <span className="ml-1 text-xl font-semibold text-gray-500">/month</span>
                            </p>
                            <p className="mt-6 text-gray-500">For growing businesses.</p>
                            <ul role="list" className="mt-6 space-y-6">
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> 1 Store</li>
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> 25 Products</li>
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> 1.5% + 20p Transaction Fee</li>
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> Booking & Events System</li>
                            </ul>
                        </div>
                        <div className="mt-8">
                            {userTenants.length > 0 ? (
                                <form action={async (formData) => { await createSubscriptionCheckout(formData); }}>
                                    <input type="hidden" name="plan" value="essential" />
                                    <input type="hidden" name="tenantId" value={userTenants[0].id} /> {/* upgrading first tenant for now */}
                                    <button type="submit" className="w-full bg-blue-600 border border-transparent rounded-md py-3 px-5 text-base font-medium text-white hover:bg-blue-700">
                                        Upgrade to Essential
                                    </button>
                                </form>
                            ) : (
                                <p className="text-sm text-red-500">Create a store first to upgrade.</p>
                            )}
                        </div>
                    </div>

                    {/* Pro Plan */}
                    <div className="relative p-8 bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col">
                        <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-900">Pro</h3>
                            <p className="mt-4 flex items-baseline text-gray-900">
                                <span className="text-5xl font-extrabold tracking-tight">£30</span>
                                <span className="ml-1 text-xl font-semibold text-gray-500">/month</span>
                            </p>
                            <p className="mt-6 text-gray-500">For serious merchants.</p>
                            <ul role="list" className="mt-6 space-y-6">
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> 5 Stores</li>
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> Unlimited Products</li>
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> 1% + 10p Transaction Fee</li>
                                <li className="flex"><span className="text-green-500 mr-3">✓</span> No Ads</li>
                            </ul>
                        </div>
                        <div className="mt-8">
                            {userTenants.length > 0 ? (
                                <form action={async (formData) => { await createSubscriptionCheckout(formData); }}>
                                    <input type="hidden" name="plan" value="pro" />
                                    <input type="hidden" name="tenantId" value={userTenants[0].id} />
                                    <button type="submit" className="w-full bg-purple-600 border border-transparent rounded-md py-3 px-5 text-base font-medium text-white hover:bg-purple-700">
                                        Upgrade to Pro
                                    </button>
                                </form>
                            ) : (
                                <p className="text-sm text-red-500">Create a store first to upgrade.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
