import { allBanners } from "@business-logic/domainUtils";
import BannerSlides from "./BannerSlides";
import { BannersWithImages } from "@/app/types";


export default async function BannerCarousel() {
  const banners: BannersWithImages[] = await allBanners();

  return (
    <div className="relative">
      <BannerSlides banners={banners} />
    </div>
  );
}

