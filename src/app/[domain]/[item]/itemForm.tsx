"use client";
import { Size, Colour, Ribbon, Product, StripeProduct } from "@/app/types";
import { useState } from "react";
import { useShoppingCart } from "use-shopping-cart";
import { supabase } from "@business-logic/lib/supabase";
import { allUppercase, capitalizeFirstLetter } from '@/app/zod'
export default function ItemForm({
	product,
	sizeTable,
	colourTable,
	ribbonTable,
	products,
}: {
	product: Product;
	sizeTable: Size;
	colourTable: Colour;
	ribbonTable: Ribbon;
	products: Product[];
}) {
	const [selectedSize, setSelectedSize] = useState<string>("");
	const [selectedColour, setSelectedColour] = useState<string>("");
	const [selectedRibbon, setSelectedRibbon] = useState<string>("");
	const [message, setMessage] = useState<string>("");
	const [showSizeWarning, setShowSizeWarning] = useState<boolean>(false);
	const [showColourWarning, setShowColourWarning] = useState<boolean>(false);
	const [cartSuccess, setCartSuccess] = useState<boolean>(false);
	const [buttonText, setButtonText] = useState<string>("Add to Cart");
	const [user, setUser] = useState<any>(null);
	useState(() => {
		supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
	});
	const { addItem } = useShoppingCart();

	function getObjectById(array: StripeProduct[], id: number) {
		return array.find((item) => item.id === id);
	}

	// 1. Convert your Product[] -> StripeProduct[]
	const stripeProducts: StripeProduct[] = products.map(p => ({
		id: p.id,
		price_id: p.price_id,// string (Stripe Price ID)
		name: p.name,
		price: p.price * 100,   // cents
		currency: 'gbp',
		image: p.image,
		description: p.name,
	}));

	// 2. Now the helper is happy
	const stripeProduct = getObjectById(stripeProducts, product.id);

	function addToCart() {
		let showWarning = false;
		if (!selectedSize) {
			setShowSizeWarning(true);
			showWarning = true;
		}
		if (!selectedColour) {
			setShowColourWarning(true);
			showWarning = true;
		}
		if (showWarning) {
			setTimeout(() => {
				setShowSizeWarning(false);
				setShowColourWarning(false);
			}, 1000);
			return;
		}

		// Create new metadata for current item
		const newMetadata = {
			size: selectedSize,
			msg: message,
			productId: product.id,
			colour: selectedColour,
			ribbon: selectedRibbon,
			price: product.price,
		};

		// Get existing metadata for this product if it exists
		//const existingItem = cartDetails?.[product.id];
		// const existingMetadata = existingItem?.product_metadata?.data || [];

		if (stripeProduct) {
			// Create a unique ID for this specific product variation
			const uniqueId = `${product.id}-${Date.now()}`;

			// Create a new product object with the unique ID
			const uniqueProduct = {
				...stripeProduct,
				id: uniqueId,
			};

			addItem(uniqueProduct, {
				product_metadata: {
					data: [newMetadata], // Each item has its own metadata
					userID: user?.id
				},
				count: 1
			});

			setCartSuccess(true);
			setButtonText("Product Added!");

			setTimeout(() => {
				setCartSuccess(false);
				setButtonText("Add to Cart");
			}, 2000);
		} else {
			console.error("Product not found!");
		}
	}

	return (
		<div className="max-w-md mx-auto p-6 bg-white ">

			<h2 className="text-3xl capitalize tracking-wide text-gray-800">
				{product.name}
			</h2>
			<p className="text-xl font-semibold uppercase text-mono-600"> £{product.price.toFixed(2)}</p>
			<h2 className="text-xl font-bold mt-4 mb-2">Customize Your Product</h2>

			<form className="space-y-4">
				{/* Size Selection */}
				<div>
					<label htmlFor="size" className="block text-sm font-medium text-gray-700 mb-1">
						What size are you? *
					</label>
					<select
						id="size"
						value={selectedSize}
						onChange={(e) => setSelectedSize(e.target.value)}
						className={`uppercasew-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${showSizeWarning
							? "border-red-500 bg-red-50"
							: "border-gray-300"
							}`}
					>
						<option value="">Select Size</option>
						{sizeTable.map((s) => (
							<option key={s.id} value={s.size}>
								{s.size}
							</option>
						))}
					</select>
					{showSizeWarning && (
						<p className="text-red-500 text-xs mt-1">Please select a size</p>
					)}
				</div>

				{/* Colour Selection */}
				<div>
					<label htmlFor="colour" className="block text-sm font-medium text-gray-700 mb-1">
						What colour do you want? *
					</label>
					<select
						id="colour"
						value={selectedColour}
						onChange={(e) => setSelectedColour(e.target.value)}
						className={` uppercasew-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${showColourWarning
							? "border-red-500 bg-red-50"
							: "border-gray-300"
							}`}
					>
						<option value="">Select Colour</option>
						{colourTable.map((c) => (
							<option key={c.id} value={c.colour}>
								{capitalizeFirstLetter(c.colour)}
							</option>
						))}
					</select>
					{showColourWarning && (
						<p className="text-red-500 text-xs mt-1">Please select a colour</p>
					)}
				</div>

				{/* Ribbon Selection */}
				{ribbonTable && ribbonTable.length > 0 && (
					<div>
						<label htmlFor="ribbon" className="block text-sm font-medium text-gray-700 mb-1">
							Select a ribbon (optional)
						</label>
						<select
							id="ribbon"
							value={selectedRibbon}
							onChange={(e) => setSelectedRibbon(e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 capitalize"
						>
							{ribbonTable.map((r) => (
								<option key={r.id} value={r.ribbon}>
									{capitalizeFirstLetter(r.ribbon)}
								</option>
							))}
						</select>
					</div>
				)}

				{/* Message Input */}
				<div>
					<label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
						Enter a message (optional)
					</label>
					<input
						type="text"
						id="message"
						value={message}
						onChange={(e) => setMessage(e.target.value)}
						placeholder="Type your message here"
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				{/* Add to Cart Button */}
				<div className="pt-4">
					<button
						type="button"
						onClick={addToCart}
						disabled={cartSuccess}
						className={`w-full px-4 py-2 rounded-md font-medium transition-colors duration-200 ${cartSuccess
							? "bg-green-500 text-white"
							: "bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
							} disabled:opacity-75`}
					>
						{allUppercase(buttonText)}
					</button>
				</div>
			</form>
		</div>
	);
}
