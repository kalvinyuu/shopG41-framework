import { currentUser } from "@clerk/nextjs/server";
import { SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import Image from "next/image";

export default async function Navbar() {
  const user = await currentUser();

  return (
    <nav className="flex w-full items-center justify-between border-2 border-black shadow-md h-16 px-4">
      {/* Logo */}
      <Link href="/" className="group flex items-center bg-black text-white px-3 py-1">
        <span className="font-jersey-10 text-4xl tracking-wider">SHOP</span>
        <div className="relative w-12 h-12 ml-2">
          {/* Chicken Image - visible by default */}
          <Image
            src="/chicken.png"
            alt="Shop Logo"
            width={48}
            height={48}
            className="transition-opacity duration-300 group-hover:opacity-0"
          />
          {/* G41 Text - hidden by default, visible on hover */}
          <div className="absolute inset-0 flex items-center justify-center text-mono-off-white font-jersey-10 text-4xl opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            G41
          </div>
        </div>
      </Link>

      {/* Clerk Auth */}
      <div className="flex items-center">
        {user ? (
          <UserButton afterSignOutUrl="/" />
        ) : (
          <SignInButton mode="modal">
            <button className="font-jersey-10 text-2xl tracking-wider uppercase">
              Sign In
            </button>
          </SignInButton>
        )}
      </div>
    </nav>
  );
}