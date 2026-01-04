import { config } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css'
config.autoAddCss = false;
import { getThemes } from "@/app/[domain]/actions";
import Navbar from '@/app/[domain]/navbar/navbar'
//import  NavContent  from "@/app/navbar/navRest"
import CartProvider from './components/cartProvider';
import { ClerkProvider } from '@clerk/nextjs';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFacebook, faInstagram } from '@fortawesome/free-brands-svg-icons';
//import Image from 'next/image';
import Link from 'next/link';

export const metadata = {
	title: 'Unique Boutique - Custom Pajamas',
	description: 'Create your dream pajamas at Unique Boutique!',
	icons: {
		icon: '/chicken.png',
	},
};


export default async function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	let themeStyle = {};
	let fontUrl = "";

	try {
		const themes = await getThemes();
		const activeTheme = themes.find((t) => t.isActive);

		if (activeTheme?.properties) {
			const props = JSON.parse(activeTheme.properties);
			themeStyle = {
				"--font-primary": props.fontFamily,
				"--color-primary": props.primaryColor,
				"--color-secondary": props.secondaryColor,
				fontFamily: props.fontFamily ? `"${props.fontFamily}", sans-serif` : undefined,
			};

			if (props.fontFamily) {
				fontUrl = `https://fonts.googleapis.com/css2?family=${props.fontFamily.replace(/ /g, '+')}:wght@400;700&display=swap`;
			}
		}
	} catch (e) {
		console.error("Failed to load theme", e);
	}

	return (
		<ClerkProvider>
			<html lang="en">
				<head>
					{fontUrl ? <link rel="stylesheet" href={fontUrl} /> : null}
				</head>
				<body className="overflow-x-hidden font-sans text-black p-8 mx-auto max-w-7xl space-y-8" style={themeStyle as React.CSSProperties}>
					<CartProvider>
						<header>
							<Navbar />
						</header>
						<main className="">
							{children}
							<SpeedInsights />
						</main>
						<footer className="py-6 text-center border-t-2 border-black ">
							<p className="text-gray-700 ">Made with love at Unique Boutique</p>
							<p>
								<a href="#" className="text-gray-700 font-bold hover:underline ">Contact Us</a> |{' '}
								<a href="#" className="text-gray-700 font-bold hover:underline ">Our Story</a>
							</p>
							<div className="flex justify-center space-x-4 mt-4">
								<Link href="https://facebook.com" className="text-gray-700 hover:text-pink-500">
									<FontAwesomeIcon icon={faFacebook} size="2x" />
								</Link>
								<Link href="https://instagram.com" className="text-gray-700 hover:text-pink-500">
									<FontAwesomeIcon icon={faInstagram} size="2x" />
								</Link>
							</div>
						</footer>
					</CartProvider>
				</body>
			</html>
		</ClerkProvider>
	);
}
