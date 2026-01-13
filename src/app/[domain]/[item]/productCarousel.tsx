'use client';

import { useState } from 'react';
import Image from 'next/image';

interface Product {
  name: string;
  price: number;
  shopBy: string;
}

interface ProductImage {
  id: number;
  url: string;
  name: string;
  product?: Product;
}

interface ProductGalleryProps {
  images: ProductImage[];
  product: Product;
}

export default function ProductCarousel({ images, product: _product }: ProductGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) {
    return <div className="text-center py-10">No images to display.</div>;
  }

  const goToPrevious = () => {
    const isFirstImage = currentIndex === 0;
    const newIndex = isFirstImage ? images.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastImage = currentIndex === images.length - 1;
    const newIndex = isLastImage ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  const currentImage = images[currentIndex];

  return (
    <div className="relative w-full group">
      {/* Main content: Image and Details */}
      {/* Move the border and rounded-lg directly to the image container itself */}
      <div className="flex flex-col shadow-lg rounded-lg overflow-hidden"> {/* Removed border-2 here */}

        {/* IMAGE - Now, this is the div that gets the border and rounded corners */}
        {/* We want the image to fill THIS container, which also has the border. */}
        <div className="relative w-full aspect-[3/4] overflow-hidden border-2 border-mono-black rounded-t-lg"> {/* Added border-2, border-mono-black, and rounded-t-lg */}
          <Image
            src={currentImage.url}
            alt={currentImage.name}
            fill
            className="object-cover"
          />
        </div>
      </div>

      {/* Navigation Buttons */}
      {images.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 bg-white bg-opacity-50 rounded-full shadow-md hover:bg-opacity-75 transition-all duration-300 opacity-0 group-hover:opacity-100"
            aria-label="Previous Image"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={goToNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 bg-white bg-opacity-50 rounded-full shadow-md hover:bg-opacity-75 transition-all duration-300 opacity-0 group-hover:opacity-100"
            aria-label="Next Image"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
