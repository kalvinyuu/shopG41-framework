'use client';
import { useShoppingCart, formatCurrencyString } from 'use-shopping-cart';
import Image from 'next/image';
import { Item } from '@/app/types';

export default function CartItem({ item }: { item: any }) {
  const { name, image, quantity, price, id } = item;
  const { removeItem } = useShoppingCart();
  const metaDataArray = Object.values(item.product_data.data);
  console.log(metaDataArray)
  const removeItemFromCart = () => {
    removeItem(id);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4 shadow-sm hover:shadow-md transition-shadow">
      {/* Main item info */}
      <div className="flex items-start gap-4 mb-4">
        <div className="relative flex-shrink-0">
          <Image 
            alt={`${name}`} 
            src={`${image}`} 
            width={80} 
            height={80} 
            className="rounded-lg border-2 border-black object-cover"
          />
          <div className="absolute -top-2 -right-2 bg-gray-800 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-medium">
            {quantity}
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-lg leading-tight mb-1">
            {name}
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">
              {formatCurrencyString({ value: price, currency: 'GBP' })}
            </span>
            <button
              onClick={removeItemFromCart}
              className="px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors border border-red-200 hover:border-red-300"
            >
              Remove
            </button>
          </div>
        </div>
      </div>

      {/* Metadata cards */}
      {metaDataArray.length > 0 && (
        <div className="border-t border-gray-100 pt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            Customization Details:
          </h4>
          <div className="grid gap-3">
            {metaDataArray.map((metaData: any, index: number) => {
              const { colour, msg, ribbon, size } = metaData;
              const hasDetails = size || colour || ribbon || msg;
              
              if (!hasDetails) return null;
              
              return (
                <div 
                  key={index} 
                  className="bg-gray-50 border border-gray-200 rounded-md p-3"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-black rounded-full"></div>
                    <span className="font-medium text-gray-800 text-sm">
                      Item {index + 1}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {size && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Size:</span>
                        <span className="font-medium text-gray-800 bg-white px-2 py-1 rounded border">
                          {size}
                        </span>
                      </div>
                    )}
                    {colour && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">Colour:</span>
                        <span className="font-medium text-gray-800 bg-white px-2 py-1 rounded border">
                          {colour}
                        </span>
                      </div>
                    )}
                    {ribbon && (
                      <div className="flex items-center gap-2 col-span-2">
                        <span className="text-gray-500">Ribbon:</span>
                        <span className="font-medium text-gray-800 bg-white px-2 py-1 rounded border">
                          {ribbon}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {msg && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <span className="text-gray-500 text-sm">Message:</span>
                      <p className="mt-1 text-gray-800 bg-white p-2 rounded border text-sm italic">
                        {msg}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
