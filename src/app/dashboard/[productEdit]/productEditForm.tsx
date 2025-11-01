import {Product} from '@/app/types'
export default function ProductEditForm({ product }: { product: Product }) {
  return (
    <>
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Product Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          defaultValue={product.name}
        />
      </div>

      <div>
        <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
          Price
        </label>
        <input
          type="number"
          id="price"
          name="price"
          step="0.01"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          defaultValue={product.price}
        />
      </div>

      <div>
        <label htmlFor="shopBy" className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          id="shopBy"
          name="shopBy"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
		  defaultValue={product.shopBy}
        >
          <option value="">Select Category</option>
          <option value="mens">Mens</option>
          <option value="womens">Womens</option>
          <option value="kids">Kids</option>
        </select>
      </div>

      <div className="flex items-center">
        <input
          id="inUse"
          name="inUse"
          type="checkbox"
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          defaultChecked={product.inUse}
        />
        <label htmlFor="inUse" className="ml-2 block text-sm text-gray-900">
          In Use
        </label>
      </div>
    </>
  );
}
