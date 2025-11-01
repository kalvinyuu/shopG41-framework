"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Banners } from "../types";

export default function BannerSlides({ banners }: { banners: Banners[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [banners.length]);

  return (
    <div className="w-screen relative overflow-hidden">
      {/* Main Banner Container */}
      <div className="h-[60vh] min-h-[500px] max-h-[700px] relative">
        <div
          className="flex h-full transition-transform duration-500 ease-in-out"
          style={{
            transform: `translateX(-${index * (100 / banners.length)}%)`,
            width: `${banners.length * 100}%`,
          }}
        >
          {banners.map((banner) => (
            <div
              key={banner.bannerId}
              className="relative flex-shrink-0 w-full h-full"
              style={{ width: `${100 / banners.length}%` }}
            >
              {/* BLURRED BACKGROUND LAYER - Full Width */}
              <div className="absolute inset-0 z-0">
                <Image
                  src={banner.imageUrl ?? "/fallback-image.jpg"}
                  alt=""
                  fill
                  className="object-cover scale-110" // Scale up to hide blur edges
                  priority={banner.bannerId === banners[0]?.bannerId}
                  sizes="100vw"
                  style={{
                    filter: 'blur(20px) brightness(0.9)',
                  }}
                />
              </div>

              {/* SHARP FOREGROUND IMAGE - Centered with max width */}
              <div className="relative z-10 w-full h-full flex items-center justify-center">
                <div className="w-full max-w-6xl h-full relative mx-auto">
                  <Image
                    src={banner.imageUrl ?? "/fallback-image.jpg"}
                    alt={banner.name ?? "Promotional banner"}
                    fill
                    className="object-contain"
                    priority={banner.bannerId === banners[0]?.bannerId}
                    sizes="(max-width: 768px) 100vw, 80vw"
                  />
                </div>
              </div>

              {/* Text Content */}
              <div className="absolute inset-0 flex items-end justify-center z-20 pb-12">
                <div className="text-center text-white px-4 max-w-4xl mx-auto">
                  <h2 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-lg">
                    {banner.name}
                  </h2>
                  <p className="text-lg md:text-xl mb-6 drop-shadow-md max-w-2xl mx-auto">
                    {banner.description}
                  </p>
                  <button className="bg-white text-black px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg">
                    Shop Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dots Indicator */}
        {banners.length > 1 && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-30">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  i === index 
                    ? "bg-white scale-125" 
                    : "bg-white/60 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
