"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createTenant } from "@business-logic/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition duration-300 disabled:bg-gray-400"
    >
      {pending ? "Creating..." : "Create Your Store"}
    </button>
  );
}

export default function CreateTenantPage() {
  const initialState: { message: string; errors: { name?: string[] } } = { message: "", errors: {} };
  const [state, dispatch] = useActionState(createTenant, initialState);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-center text-gray-800">
          Create Your Store
        </h1>
        <p className="text-center text-gray-600">
          Choose a name for your store. This will be used as your subdomain.
        </p>
        <form action={dispatch} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Store Name
            </label>
            <div className="mt-1 flex rounded-md shadow-sm">
              <input
                id="name"
                name="name"
                type="text"
                required
                className="flex-1 block w-full rounded-none rounded-l-md border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2"
                placeholder="my-awesome-store"
              />
              <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                .localhost:3000
              </span>
            </div>
            {state?.errors?.name && (
              <p className="mt-2 text-sm text-red-600">{state.errors.name.join(", ")}</p>
            )}
          </div>

          <SubmitButton />

          {state?.message && (
            <p className="mt-2 text-sm text-red-600">{state.message}</p>
          )}
        </form>
      </div>
    </div>
  );
}
