import { allBanners } from "../../[domain]/utils";
import BannerSlides from "./BannerSlides";
import { BannersWithImages } from "../types";


export default async function BannerCarousel() {
  const banners: BannersWithImages[] = await allBanners();
  
  return (
    <div className="relative">
      <BannerSlides banners={banners} />
    </div>
  );
}
 
