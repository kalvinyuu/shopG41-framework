import ProductEditor from "./productEditor";
import ImageForm from "./imageForm";
import OrderDisplayer from "./orderDisplayer";
import ImageBank from "./imageDisplay";
import StripeOnboarding from "./StripeOnboarding";

export default async function AdminDashboard() {
  return (
    <div className="min-h-screen   p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 ">Admin Dashboard</h1>
          <p className="text-gray-600">
            This page is restricted to users with the &apos;admin&apos; role
          </p>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <section className="rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800  mb-4">
                Stripe Onboarding
              </h2>
              <StripeOnboarding />
            </section>
            <section className="rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800  mb-4">
                Form Section
              </h2>
              {/* <Form products={prod}/> */}
              <ImageForm />
            </section>
            <section className="rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800  mb-4">
                Product Editor
              </h2>
              <ProductEditor />
            </section>
          </div>
          <div className="space-y-6">
            <section className="rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800  mb-4">
                Orders
              </h2>
              <OrderDisplayer />
            </section>
            <section className="rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-800  mb-4">
                Image Display (for banners etc.)
              </h2>
              <ImageBank />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
