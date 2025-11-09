import Shop from "@/app/components/shop";
import BannerCarousel from "@/app/components/bannerCarousel";
import WelcomeCard from "@/app/components/welcomeCard";
export const revalidate = 3600;
export const dynamic = 'force-dynamic';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center w-full bg-fixed">
	  <WelcomeCard />
      <BannerCarousel />
      <Shop />
    </div>
  );
}
