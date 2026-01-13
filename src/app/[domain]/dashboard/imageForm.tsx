"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { createProductWithImage } from "@business-logic/domainActions";
import ProductForm from "./productForm";
import BannerForm from "./bannerForm";
import Image from "next/image";

export const IMAGE_TYPES = [
	{ value: "product-main", label: "Product Main Image" },
	{ value: "product-secondary", label: "Product Gallery Image" },
	{ value: "banner-product", label: "Product Banner" },
	{ value: "banner-promotional", label: "Promotional Banner" },
	{ value: "banner-hero", label: "Hero Banner" },
];

/*
if(image.type== 'product-main'){
conditonally render product details
db.insert(products) all columns
}
else (image.type== 'product-secondary'){
conditonally render product details
db.insert(products) all columns except imageURL
}
needs to create db.schema for the banners
conditonally render banner section component
and update db appropaitley
 */

export function SubmitButton() {
	const { pending } = useFormStatus();

	return (
		<button
			type="submit"
			disabled={pending}
			className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
		>
			{pending ? "Creating Product..." : "Create Product"}
		</button>
	);
}

export default function ImageForm() {
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [imageFile, setImageFile] = useState<File | null>(null);
	const [isConverting, setIsConverting] = useState(false);
	const [selectedImageType, setSelectedImageType] = useState("");
	const [fileName, setFileName] = useState<string>("");

	const convertToWebP = async (file: File): Promise<File> => {
		return new Promise((resolve, reject) => {
			const img = new window.Image();
			const canvas = document.createElement("canvas");
			const ctx = canvas.getContext("2d")!;

			img.onload = () => {
				canvas.width = img.width;
				canvas.height = img.height;
				ctx.drawImage(img, 0, 0);

				canvas.toBlob(
					(blob) => {
						if (!blob) {
							reject(new Error("Failed to convert image to WebP"));
							return;
						}
						const webpFile = new File(
							[blob],
							file.name.replace(/\.[^/.]+$/, ".webp"),
							{
								type: "image/webp",
							},
						);
						resolve(webpFile);
					},
					"image/webp",
					0.5, // Quality (0.8 = 80%)
				);
			};

			img.onerror = () => reject(new Error("Image loading failed"));
			img.src = URL.createObjectURL(file);
		});
	};

	const formatFileName = (name: string) => {
		if (!name) return "";
		return name
			.replace(/\.[^/.]+$/, "") // Remove file extension
			.replace(/([A-Z])/g, " $1") // Add space before capital letters for camelCase
			.replace(/[_-]/g, " ") // Replace underscores and hyphens with spaces
			.trim()
			.replace(/^\w/, (c) => c.toUpperCase()); // Capitalize the first letter
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0] ?? null;
		if (!file) {
			setPreviewUrl(null);
			setImageFile(null);
			setFileName("");
			return;
		}
		setFileName(formatFileName(file.name));

		try {
			setIsConverting(true);

			// Convert to WebP if it's a JPEG/PNG (skip if already WebP)
			const webpFile =
				file.type === "image/webp" ? file : await convertToWebP(file);
			setImageFile(webpFile);

			// Update preview
			const url = URL.createObjectURL(webpFile);
			setPreviewUrl(url);
		} catch (error) {
			console.error("Conversion failed:", error);
			// Fallback to original file
			setImageFile(file);
			setPreviewUrl(URL.createObjectURL(file));
		} finally {
			setIsConverting(false);
		}
	};

	return (
		<div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
			<h2 className="text-2xl font-bold mb-6">Upload Image/Product</h2>

			<form
				action={async (formData) => {
					if (imageFile) {
						formData.set("image", imageFile); // Override with WebP file
					}
					await createProductWithImage(formData);
				}}
				className="space-y-4"
			>
				<div>
					<label
						htmlFor="imageType"
						className="block text-sm font-medium text-gray-700 mb-1"
					>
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

				{/* Image Upload */}
				<div>
					<label
						htmlFor="image"
						className="block text-sm font-medium text-gray-700 mb-1"
					>
						Product Image {isConverting && "(Converting to WebP...)"}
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

				{/* Image Preview */}
				{previewUrl && (
					<div className="mt-4">
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Preview (WebP)
						</label>
						<div className="border border-gray-300 rounded-md p-2">
							<Image
								src={previewUrl}
								alt="Preview"
								width={500}
								height={500}
								className="max-w-full h-48 object-contain mx-auto"
							/>
						</div>
					</div>
				)}

				{/* Image Metadata */}
				<div>
					<label
						htmlFor="imageName"
						className="block text-sm font-medium text-gray-700 mb-1"
					>
						Image Name
					</label>
					<input
						type="text"
						id="imageName"
						name="imageName"
						required
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						defaultValue={fileName}
						key={fileName}
					/>
				</div>

				<div className="grid grid-cols-2 gap-4">
					<div>
						<label
							htmlFor="imageWidth"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Width (px)
						</label>
						<input
							type="number"
							id="imageWidth"
							name="imageWidth"
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Width"
						/>
					</div>
					<div>
						<label
							htmlFor="imageHeight"
							className="block text-sm font-medium text-gray-700 mb-1"
						>
							Height (px)
						</label>
						<input
							type="number"
							id="imageHeight"
							name="imageHeight"
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							placeholder="Height"
						/>
					</div>
				</div>

				{/* Conditionally render fields based on image type */}
				{selectedImageType &&
					(selectedImageType.startsWith("product-") ? (
						<ProductForm fileName={fileName} key={fileName} />
					) : (
						<BannerForm fileName={fileName} key={fileName} />
					))}

				<div className="pt-4">
					<SubmitButton />
				</div>
			</form>
		</div>
	);
}
