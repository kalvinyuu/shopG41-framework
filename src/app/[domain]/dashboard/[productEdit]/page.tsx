import { deleteProductFromCatalogue } from "@business-logic/domainActions";
import { redirect, notFound } from 'next/navigation';
import Image from 'next/image';
import { getImage, getProduct, getAllImages } from "@business-logic/domainUtils";
import EditDeleteForm from './editDeleteForm';
import { Image as ImageSchema, Product as ProductSchema } from '@/app/zod';

const truncateText = (text: string, maxLength: number) =>
  text.length > maxLength ? text.substring(0, maxLength) + "…" : text;

async function handleDelete(productId: number) {
  'use server';
  await deleteProductFromCatalogue(productId);
  redirect('/dashboard'); // or wherever you want to redirect
}

export default async function Crud({ params }: { params: Promise<{ crud: string }> }) {
  const { crud } = await params
  const id = parseInt(crud, 10);
  const rawImage = await getImage(id);
  const imageResult = ImageSchema.safeParse(rawImage);
  const allImages = await getAllImages();
  if (!imageResult.success) {
    notFound();
  }
  const image = imageResult.data;
  const product = image.productId ? await getProduct(image.productId) : null;
  const productResult = ProductSchema.nullable().safeParse(product);
  if (!productResult.success) {
    notFound();
  }
  return (
    <div className="max-w-lg mx-auto p-6 space-y-6">
      <div className="relative w-full aspect-[3/4] overflow-hidden">
        <Image
          src={image.url}
          alt={image.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover border-b-2 border-mono-black shadow-md"
        />
      </div>

      <div className="flex flex-col gap-1 p-4">
        <h2 className="text-sm font-bold uppercase tracking-wide">
          {truncateText(image.product?.name ?? image.name, 26)}
        </h2>
        {image.product && (
          <>
            <p className="text-sm font-bold">£{image.product.price.toFixed(2)}</p>
            <p className="text-xs uppercase text-mono-500">{image.product.shopBy}</p>
          </>
        )}
      </div>

      {image.productId ? (
        <>
          <form action={handleDelete.bind(null, image.productId)}>
            <button
              type="submit"
              className="w-full py-2 border-2 border-mono-black bg-mono-50 text-mono-black font-bold uppercase tracking-wider hover:bg-mono-black hover:text-mono-50 transition-colors"
            >
              Delete Product
            </button>
          </form>

          {productResult.data ? (
            <EditDeleteForm image={image} product={productResult.data} allImages={allImages} />
          ) : (
            <p className="text-center text-gray-500">
              The product associated with this image could not be found.
            </p>
          )}
        </>
      ) : (
        <p className="text-center text-gray-500">
          This image is not linked to a product.
        </p>
      )}
    </div>
  );
}
