import './globals.css';
import { config } from '@fortawesome/fontawesome-svg-core'
import '@fortawesome/fontawesome-svg-core/styles.css'
config.autoAddCss = false;
import Navbar from '@/app/navbar/navbar';
import { ClerkProvider } from '@clerk/nextjs';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Link from 'next/link';

import { Jersey_10 } from 'next/font/google';

const jersey10 = Jersey_10({
	subsets: ['latin'],
	weight: '400',
	variable: '--font-jersey-10',
});

export const metadata = {
	title: 'Shop Name - Good Products & Services',
	description: 'Discover quality products and exceptional services.',
	icons: {
		icon: '/chicken.png',
	},
};


export default async function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<ClerkProvider>
			<html lang="en" className={`${jersey10.variable}`}>
				<head />
				<body className="overflow-x-hidden font-sans text-black bg-white p-8 mx-auto max-w-7xl space-y-8">
						<header>
							<Navbar />
						</header>
						<main className="">
							{children}
							<SpeedInsights />
						</main>
						<footer className="py-6 text-center border-t-2 border-black ">
							<p className="text-black ">Providing quality products and exceptional services.</p>
							<p className="text-black ">
								<a href="#" className="font-bold hover:underline ">Contact Us</a> |{' '}
								<a href="#" className="font-bold hover:underline ">Our Story</a>
							</p>
						</footer>
				</body>
			</html>
		</ClerkProvider>
	);
}
