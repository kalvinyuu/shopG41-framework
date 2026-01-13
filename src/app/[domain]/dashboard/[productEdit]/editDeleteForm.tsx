'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { updateProduct } from '@business-logic/domainActions';
import ProductEditForm from './productEditForm';
import Image from 'next/image';
import { z } from 'zod';
import { Image as ImageSchema, Product as ProductSchema } from '@/app/zod';
import { StaticImport } from 'next/dist/shared/lib/get-img-props';

const IMAGE_TYPES = [
  { value: 'product-main', label: 'Product Main Image' },
  { value: 'product-secondary', label: 'Product Gallery Image' },
];

type ImageFormProps = {
  image: z.infer<typeof ImageSchema>;
  product: z.infer<typeof ProductSchema>;
  allImages: z.infer<typeof ImageSchema>[];
};

export function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
    >
      {pending ? 'Creating Product...' : 'Create Product'}
    </button>
  );
}

export default function EditDeleteForm({ image, product, allImages }: ImageFormProps) {
  // const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | ''>('');
  const [imageSelector, setImageSelector] = useState<string>(image.url);
  const [isConverting, setIsConverting] = useState(false);
  const [selectedImageType, setSelectedImageType] = useState(image.type || '');
  const [imageSource, setImageSource] = useState<File | string | StaticImport>(imageSelector)
  const convertToWebP = async (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to convert image to WebP'));
              return;
            }
            const webpFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.webp'), {
              type: 'image/webp',
            });
            resolve(webpFile);
          },
          'image/webp',
          0.8 // Quality (0.8 = 80%)
        );
      };

      img.onerror = () => reject(new Error('Image loading failed'));
      img.src = URL.createObjectURL(file);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? '';
    if (!file) {
      // setPreviewUrl('');
      setImageFile('');
      return;
    }

    try {
      setIsConverting(true);

      // Convert to WebP if it's a JPEG/PNG (skip if already WebP)
      const webpFile = file.type === 'image/webp' ? file : await convertToWebP(file);
      setImageFile(webpFile);

      // Update preview
      // const url = URL.createObjectURL(webpFile);
      // setPreviewUrl(url);
    } catch (error) {
      console.error('Conversion failed:', error);
      // Fallback to original file
      setImageFile(file);
      setImageSource(imageFile)
      // setPreviewUrl(URL.createObjectURL(file));
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Create Product</h2>

      <form
        action={async (formData) => {
          if (imageFile) {
            formData.set('image', imageFile); // Override with WebP file
          }
          await updateProduct(product.id, formData);
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor="imageType" className="block text-sm font-medium text-gray-700 mb-1">
            Image Type
          </label>
          <select
            id="imageType"
            name="imageType"
            required
            value={selectedImageType} // Controlled component
            onChange={(e) => setSelectedImageType(e.target.value)} // Update state on change
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select an image type</option>
            {IMAGE_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {/* Image Upload */}
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
              Product Image {isConverting && '(Converting to WebP...)'}
            </label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isConverting}
            />
          </div>
          {/*Image Selector*/}
          <div>
            <label htmlFor="imageType" className="block text-sm font-medium text-gray-700 mb-1">
              Image Type
            </label>
            <select
              id="imageSelector"
              name="imageSelector"
              required
              value={imageSelector} // Controlled component
              onChange={(e) => {
                const newUrl = e.target.value;
                setImageSelector(newUrl);     // update selector state
                setImageSource(newUrl);       // update preview source immediately
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select an image </option>
              {allImages.map((image) => (
                <option key={image.url} value={image.url}>
                  {image.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        {/* Image Preview */}
        {imageSource && !(imageSource instanceof File) && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preview (WebP)
            </label>
            <div className="relative w-full h-64 border border-gray-300 rounded-md p-2">
              <Image
                src={imageSource}
                alt="Preview"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-contain mx-auto"
              />
            </div>
          </div>
        )}

        {/* Image Metadata */}
        <div>
          <label htmlFor="imageName" className="block text-sm font-medium text-gray-700 mb-1">
            Image Name
          </label>
          <input
            type="text"
            id="imageName"
            name="imageName"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            defaultValue={image.name}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="imageWidth" className="block text-sm font-medium text-gray-700 mb-1">
              Width (px)
            </label>
            <input
              type="number"
              id="imageWidth"
              name="imageWidth"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              defaultValue={image.width}
            />
          </div>
          <div>
            <label htmlFor="imageHeight" className="block text-sm font-medium text-gray-700 mb-1">																									Height (px)
            </label>
            <input
              type="number"
              id="imageHeight"
              name="imageHeight"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              defaultValue={image.height}
            />
          </div>
        </div>
        {product && <ProductEditForm product={product} />}
        <div className="pt-4">
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}
