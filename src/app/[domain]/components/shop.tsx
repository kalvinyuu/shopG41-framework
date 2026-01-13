import { getAllProducts } from '@business-logic/domainUtils'
import Image from 'next/image'
import Link from "next/link";

export default async function Products() {
    try {
        const products = await getAllProducts();
        return (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 p-6">
                {products.map((product, index) => (
                    <Link
                        key={product.id}
                        href={`/${product.id}`}
                        className="group flex flex-col bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden border border-gray-200"
                    >
                        {/* IMAGE */}
                        <div className="relative w-full aspect-[3/4] overflow-hidden">
                            <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                className="object-cover group-hover:scale-105 transition-transform duration-200"
                                priority={index === 0}
                            />
                        </div>

                        {/* CONTENT */}
                        <div className="flex flex-1 flex-col gap-2 p-4">
                            <h2 className="text-sm font-medium text-gray-900 leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
                                {product.name}
                            </h2>
                            <p className="text-lg font-bold text-gray-900">£{product.price.toFixed(2)}</p>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                {product.shopBy}
                            </p>
                        </div>
                    </Link>
                ))}
            </div>
        );
    } catch (error) {
        console.error('Error fetching products:', error);
        return (
            <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
                <div className="text-center text-gray-600">
                    <h2 className="text-xl font-medium mb-2">Error Loading Products</h2>
                    <p className="text-sm">Please try again later</p>
                </div>
            </div>
        );
    }
}
