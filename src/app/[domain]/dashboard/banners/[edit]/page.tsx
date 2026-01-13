import { getImage } from "@business-logic/domainUtils";
import Image from "next/image";
import { notFound } from "next/navigation";
import BannerDetails from "../../bannerForm";

export default async function BannerEditPage({
  params,
}: {
  params: Promise<{ banners: string }>;
}) {
  const { banners } = await params;
  const imageId = parseInt(banners, 10);
  if (isNaN(imageId)) {
    return notFound();
  }

  const image = await getImage(imageId);

  if (!image) {
    return notFound();
  }

  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-6 text-2xl font-bold text-neutral-800">Edit Banner</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Current Image</h2>
          <div className="relative w-full aspect-video overflow-hidden border-2 border-mono-black shadow-md">
            <Image
              src={image.url}
              alt={image.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-4">Edit Details</h2>
          <form className="space-y-4">
            <BannerDetails fileName={image.name} />
            <div className="flex justify-between">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Update
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Delete
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
