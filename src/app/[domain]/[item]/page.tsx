import ItemForm from './itemForm'
import { getProduct, getColourTable, getSizeRibbonChart, getProductGallery, getAllProducts } from "@business-logic/domainUtils"
import ProductCarousel from './productCarousel'

import { notFound } from 'next/navigation'

export default async function Page({ params }: { params: Promise<{ item: string }> }) {
  const itemId = parseInt((await params).item, 10)

  if (isNaN(itemId)) {
    return notFound()
  }
  const product = await getProduct(itemId)
  const { sizes, ribbons } = await getSizeRibbonChart(product.shopBy);
  const colourTable = await getColourTable()
  const galleryImages = await getProductGallery(itemId);
  const products = await getAllProducts();
  console.log(ribbons)
  return (
    <div className="flex flex-col md:flex-row md:space-x-8">
      {product && products ? (
        <>
          <div className="w-full md:w-1/2 max-w-md mx-auto"> {/* Added max-w-md and mx-auto */}
            <ProductCarousel images={galleryImages} product={product} />
          </div>
          <div className="w-full md:w-1/2 mt-8 md:mt-0">
            <ItemForm
              product={product}
              sizeTable={sizes}
              ribbonTable={ribbons}
              colourTable={colourTable}
              products={products}
            />
          </div>
        </>
      ) : (
        <p>No product found</p>
      )}
    </div>
  );
}
