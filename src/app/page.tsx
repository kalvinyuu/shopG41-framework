import Link from 'next/link';
import { getUserTenants } from "@business-logic/domainUtils";
import { getAuthenticatedUser } from "@business-logic/utils";

export default async function LandingPage() {
  const userId = await getAuthenticatedUser();

  if (!userId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center w-full bg-gray-50">
        <div className="max-w-2xl mx-auto p-8">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Welcome to Our Multi-Tenant Platform
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Create your own space and start building your unique experience.
          </p>
          <Link
            href="/create-tenant"
            className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-300"
          >
            Create Your Store
          </Link>
        </div>
      </div>
    );
  }

  const userTenants = await getUserTenants(userId);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center w-full bg-gray-50">
      <div className="max-w-2xl mx-auto p-8">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          Welcome to Our Multi-Tenant Platform
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Create your own space and start building your unique experience.
        </p>

        {userTenants.length > 0 ? (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold">Your Stores</h2>
            {userTenants.map((tenant) => (
              <div key={tenant.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
                <span className="font-bold">{tenant.name}</span>
                <Link
                  href={`http://${tenant.hostname}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'}/dashboard`}
                  className="bg-green-600 text-white font-bold py-2 px-4 rounded hover:bg-green-700 transition duration-300"
                >
                  Manage Dashboard
                </Link>
              </div>
            ))}
            <Link
              href="/create-tenant"
              className="mt-4 text-blue-600 hover:underline"
            >
              Create Another Store
            </Link>
          </div>
        ) : (
          <Link
            href="/create-tenant"
            className="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-300"
          >
            Create Your Store
          </Link>
        )}
      </div>
    </div>
  );
}