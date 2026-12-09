

import { Hero, HomeCategory, PromotionalBanners } from '@/components/home';
import ComboProducts from '@/components/home/ComboProducts';
import SubscriptionPackages from '@/components/home/SubscriptionPackages';
import DeliveryCharges from '@/components/home/DeliveryCharges';
import DeliveryCoverage from '@/components/home/Deliverycoverage';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import ReadyToCookProducts from '@/components/home/ReadyToCookProducts';
import HappyCustomers from '@/components/home/Happycustomers';
import TrustedBrands from '@/components/home/Trustedbrands';
import { serverFetch } from '@/services/api';

export default async function Home() {

  const [bannersData, promotionalBannersData, categoriesData, brandsData, featuredData, readyToCookData, comboData, subscriptionPackagesData, shippingData, reviewsData, areasData] = await Promise.all([
    serverFetch<any>('/banners', { tags: ['banners'] }),
    serverFetch<any>('/promotional-banners', { tags: ['promotional-banners'] }),
    serverFetch<any>('/categories?status=active&isDeleted=false&limit=20', { tags: ['categories'] }),
    serverFetch<any>('/brands?status=active&isDeleted=false&limit=30', { tags: ['brands'] }),
    serverFetch<any>('/products/featured?limit=10', { tags: ['products'] }),
    serverFetch<any>('/products/category/ready-to-cook?limit=10', { tags: ['products'] }),
    serverFetch<any>('/products?productType=combo&status=active&limit=10', { tags: ['products'] }),
    serverFetch<any>('/subscription-packages?status=active&limit=50', { cache: 'no-store' }),
    serverFetch<any>('/shipping/local', { tags: ['shipping'] }),
    serverFetch<any>('/reviews/featured?limit=10', { tags: ['reviews'] }),
    serverFetch<any>('/area', { cache: 'no-store' }),
  ]);

  const readyCategory = categoriesData?.data?.find(
    (cat: any) =>
      cat?.slug?.toLowerCase() === 'ready-to-cook' ||
      cat?.name?.toLowerCase()?.includes('ready')
  );
  const readyCategorySlug = readyCategory?.slug || 'ready-to-cook';

  return (
    <>
      <Hero initialBanners={bannersData?.data || []} />
      <HomeCategory initialCategories={categoriesData?.data} />
      <FeaturedProducts initialProducts={featuredData?.data} />
      <ReadyToCookProducts
        initialProducts={readyToCookData?.data}
        categorySlug={readyCategorySlug}
      />
      <PromotionalBanners initialBanners={promotionalBannersData?.data || []} />
      <ComboProducts initialProducts={comboData?.data} />
      <TrustedBrands initialBrands={brandsData?.data} />
      <SubscriptionPackages initialPackages={subscriptionPackagesData?.data || []} />

      <DeliveryCharges initialData={shippingData?.data} />
      <HappyCustomers initialReviews={reviewsData?.data} />
      <DeliveryCoverage areas={areasData?.data || []} />
    </>
  );
}