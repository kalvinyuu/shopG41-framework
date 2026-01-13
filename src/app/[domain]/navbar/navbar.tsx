import USC from "@/app/[domain]/USC/USC";
import { getSupabaseUser } from "@business-logic/lib/supabase-auth";
import Link from "next/link";
// import Users from "./user";

import { getThemes } from "@business-logic/domainActions";
import Image from "next/image";

export default async function Navbar() {
  const user = await getSupabaseUser();
  let logoUrl = null;

  try {
    const themes = await getThemes();
    const activeTheme = themes.find(t => t.isActive);
    if (activeTheme?.properties) {
      const props = JSON.parse(activeTheme.properties);
      logoUrl = props.logoUrl;
    }
  } catch (e) {
    console.error("Failed to load theme logo", e);
  }

  // The user creation logic is now handled by the Clerk webhook.
  // This block is no longer needed here.

  return (
    <>
      <div className="px-6 py-3 border-black border-x-2 border-t-2 shadow-md flex justify-center">
        <h1>
          <Link
            href="/"
            className="text-gray-700 font-[comic-sans] hover:underline text-2xl flex items-center justify-center"
            style={{ fontVariant: "small-caps" }}
          >
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt="Store Logo"
                width={200}
                height={60}
                className="object-contain h-16"
              />
            ) : (
              "Unique Boutique"
            )}
          </Link>
        </h1>
      </div>

      <nav className="flex sticky top-0 w-full items-center justify-between border-2 border-black shadow-md h-16">
        <div className="flex items-center h-full divide-x divide-black divide-x-2 border-r-2 border-black">
          {["kids", "mens", "womens", "seasonal"].map((shopBy) => (
            <Link
              key={shopBy}
              href={`/${shopBy}`}
              className="flex-grow text-gray-700 hover:text-black font-medium h-full flex items-center justify-center divide-x divide-black divide-x-2 px-6"
              style={{ fontVariant: "small-caps" }}
            >
              {shopBy}
            </Link>
          ))}
        </div>

        <div className="flex items-center space-x-4 px-6">
          {user ? (
            <div className="flex items-center space-x-4">
              {/* Replace Users component with simple signout or profile link */}
              <Link href="/orders" className="text-gray-700 hover:text-black" style={{ fontVariant: "small-caps" }}>orders</Link>
              <span className="text-gray-700">{user.email}</span>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-gray-700 hover:text-black"
              style={{ fontVariant: "small-caps" }}
            >
              sign in
            </Link>
          )}
          <USC />
        </div>
      </nav>
    </>
  );
}
