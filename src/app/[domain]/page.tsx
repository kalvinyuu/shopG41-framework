import Shop from "@/app/[domain]/components/shop";
import BannerCarousel from "@/app/[domain]/components/bannerCarousel";
import WelcomeCard from "@/app/[domain]/components/welcomeCard";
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
