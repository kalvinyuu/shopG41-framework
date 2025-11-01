import { allBanners } from "../utils";
import BannerSlides from "./BannerSlides";
import { Banners } from "../types";

export default async function BannerCarousel() {
  const banners: Banners[] = await allBanners();

  return (
    <div className="relative">
      <BannerSlides banners={banners} />
    </div>
  );
}
