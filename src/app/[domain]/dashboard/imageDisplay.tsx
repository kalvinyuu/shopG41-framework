import { getImages } from "@business-logic/domainUtils";
import Image from "next/image";
import Link from "next/link";

const truncateText = (text: string, maxLength: number) =>
  text.length > maxLength ? text.substring(0, maxLength) + "…" : text;

export default async function ImageBank() {
  const bannerImages = (
    await Promise.all([
      getImages("banner-product"),
      getImages("banner-promotional"),
      getImages("banner-hero"),
    ])
  ).flat();

  return (
    <section className="p-4 md:p-6">
      <h1 className="mb-6 text-2xl font-bold text-neutral-800">Image Bank</h1>
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 md:grid-cols-3">
        {bannerImages.map((img) => (
          <Link
            href={`/dashboard/banners/${img.images.id}`}
            key={img.images.id}
            className="group flex flex-col bg-mono-50 border-2 border-mono-black shadow-md"
          >
            {/* IMAGE */}
            <div className="relative w-full aspect-video overflow-hidden">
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
                {truncateText(img.images.name, 26)}
              </h2>
            </div>

            {/* TYPE BADGE */}
            <div className="border-t-2 border-mono-black px-4 py-1 text-xs uppercase tracking-wider text-mono-600">
              {img.images.type}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
