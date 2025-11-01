export default function BannerDetails({ fileName }: { fileName: string }) {
  return (
    <>
      {/* Banner Details */}
      <div>
        <label htmlFor="bannerName" className="block text-sm font-medium text-gray-700 mb-1">
          Banner Name
        </label>
        <input
          type="text"
          id="bannerName"
          name="bannerName"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          defaultValue={fileName}
        />
      </div>

      <div>
        <label htmlFor="bannerLink" className="block text-sm font-medium text-gray-700 mb-1">
          Banner Link (URL)
        </label>
        <input
          type="url"
          id="bannerLink"
          name="bannerLink"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="https://example.com/link"
        />
      </div>

      <div>
        <label htmlFor="bannerDescription" className="block text-sm font-medium text-gray-700 mb-1">
          Banner Description
        </label>
        <textarea
          id="bannerDescription"
          name="bannerDescription"
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Brief description of the banner"
        ></textarea>
      </div>

      <div>
        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
          Start Date
        </label>
        <input
          type="date"
          id="startDate"
          name="startDate"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
          End Date
        </label>
        <input
          type="date"
          id="endDate"
          name="endDate"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center">
        <input
          id="isActive"
          name="isActive"
          type="checkbox"
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
          Is Active
        </label>
      </div>
    </>
  );
}

