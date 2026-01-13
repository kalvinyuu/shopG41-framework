// app/dashboard/_components/ProductEditor.tsx
import { getImages } from "@business-logic/domainUtils";
import { ImageProductRelation } from "@/app/types";
import Image from "next/image";
import Link from "next/link";
import DuplicateButton from "./DuplicateButton";

const truncateText = (text: string, maxLength: number) =>
  text.length > maxLength ? text.substring(0, maxLength) + "…" : text;

export default async function ProductEditor() {
  const images: ImageProductRelation[] = await getImages("product-main");

  return (
    <section className="p-4 md:p-6">
      <h1 className="mb-6 text-2xl font-bold text-neutral-800">
        Product Catalogue
      </h1>

      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 md:grid-cols-3">
        {images.map((img) => (
          // inside ProductEditor, replace each <Link …> … </Link>
          <Link
            key={img.images.id}
            href={`/dashboard/${img.images.id}`}
            className="group flex flex-col bg-mono-50 border-2 border-mono-black shadow-md"
          >
            {/* IMAGE */}
            <div className="relative w-full aspect-[3/4] overflow-hidden">
              <Image
                src={img.images.url}
                alt={img.images.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover border-b-2 border-mono-black shadow-md"
              />
            </div>

            {/* CONTENT */}
            <div className="flex flex-1 flex-col gap-1 p-4">
              <h2 className="text-sm font-bold uppercase tracking-wide">
                {truncateText(img.product_catalouge?.name ?? img.images.name, 26)}
              </h2>

              {img.product_catalouge && (
                <>
                  <p className="text-sm font-bold">
                    £{img.product_catalouge.price.toFixed(2)}
                  </p>
                  <p className="text-xs uppercase text-mono-500">
                    {img.product_catalouge.shopBy}
                  </p>
                </>
              )}
            </div>


            {/* TYPE BADGE & ACTIONS */}
            <div className="flex justify-between items-center border-t-2 border-mono-black px-4 py-1">
              <div className="text-xs uppercase tracking-wider text-mono-600">
                {img.images.type}
              </div>
              {img.product_catalouge && (
                <DuplicateButton productId={img.product_catalouge.id} />
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
