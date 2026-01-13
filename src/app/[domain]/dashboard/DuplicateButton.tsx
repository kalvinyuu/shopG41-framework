"use client";
import { duplicateProduct } from "@business-logic/domainActions";
import { useTransition } from "react";

export default function DuplicateButton({ productId }: { productId: number }) {
    const [isPending, startTransition] = useTransition();

    return (
        <button
            onClick={(e) => {
                e.preventDefault(); // Prevent Link navigation
                e.stopPropagation();
                if (confirm("Are you sure you want to duplicate this product?")) {
                    startTransition(async () => {
                        await duplicateProduct(productId);
                    });
                }
            }}
            disabled={isPending}
            className="text-xs uppercase font-bold text-blue-600 hover:text-blue-800 disabled:opacity-50 z-10 relative"
        >
            {isPending ? "Cloning..." : "Duplicate"}
        </button>
    );
}
