import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ChevronRight, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SEO from '@/components/SEO';
import ProductGallery from '@/components/products/ProductGallery';
import ProductHeader from '@/components/products/ProductHeader';
import ProductInfoPanel from '@/components/products/ProductInfoPanel';
import ProductPriceSummary from '@/components/products/ProductPriceSummary';
import ProductDownloads from '@/components/products/ProductDownloads';
import ProductShareWishlist from '@/components/products/ProductShareWishlist';
import ProductDeliveryInfo from '@/components/products/ProductDeliveryInfo';
import DocumentationIncluded from '@/components/products/DocumentationIncluded';
import ZipDeliveryCalculator from '@/components/products/ZipDeliveryCalculator';
import TrustCards from '@/components/products/TrustCards';
import PlansDrawings from '@/components/products/PlansDrawings';
import RecommendedProducts from '@/components/products/RecommendedProducts';
import CustomizationCTA from '@/components/products/CustomizationCTA';
import DescriptionTab from '@/components/products/tabs/DescriptionTab';
import SpecificationsTab from '@/components/products/tabs/SpecificationsTab';
import DownloadsTab from '@/components/products/tabs/DownloadsTab';
import SitePrepTab from '@/components/products/tabs/SitePrepTab';
import DeliveryTab from '@/components/products/tabs/DeliveryTab';
import WarrantyTab from '@/components/products/tabs/WarrantyTab';
import ReviewsTab from '@/components/products/tabs/ReviewsTab';
import FAQTab from '@/components/products/tabs/FAQTab';
import { useRecentlyViewed } from '@/lib/cartStore';
import {
  generateDescription, generateSpecifications, generateSitePrep, generatePlansDrawings,
  generateWarranty, generateDownloads, generateFAQs, generateTrustCards,
  generateRecommended, generateSEO, getProductBadges,
} from '@/utils/productIntelligence';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [zipCode, setZipCode] = useState('');
  const { addItem: addViewed } = useRecentlyViewed();

  useEffect(() => {
    setLoading(true);
    base44.entities.Product.get(id)
      .then(p => {
        setProduct(p);
        addViewed(p);
        return base44.entities.Product.filter({ status: 'active' }, '-created_date', 200);
      })
      .then(all => setAllProducts(all))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-outback-charcoal/20 border-t-outback-red rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-outback-concrete flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading font-black text-2xl text-outback-charcoal uppercase mb-2">Product Not Found</h2>
          <Link to="/shop" className="text-outback-red font-medium hover:underline">Back to Shop</Link>
        </div>
      </div>
    );
  }

  const price = product.sale_price || product.price || 0;
  const badges = getProductBadges(product);
  const description = generateDescription(product);
  const specGroups = generateSpecifications(product);
  const sitePrep = generateSitePrep(product);
  const plans = generatePlansDrawings(product);
  const warranty = generateWarranty(product);
  const downloads = generateDownloads(product);
  const faqs = generateFAQs(product);
  const trustCards = generateTrustCards(product);
  const recommended = generateRecommended(product, allProducts);
  const reviewSummary = (product.rating > 0) ? { avg: product.rating, count: product.review_count || 0 } : null;
  const seo = generateSEO(product, reviewSummary);

  const TAB_LIST = ['Description', 'Specifications', 'Downloads', 'Site Prep', 'Delivery', 'Warranty', 'Reviews', 'FAQs'];

  return (
    <div className="bg-outback-concrete min-h-screen">
      <SEO
        title={seo.seoTitle}
        description={seo.metaDescription}
        canonical={`/product/${product.id}`}
        image={product.images?.[0]}
        type="product"
        keywords={seo.keywords}
        productData={seo.productSchema}
        breadcrumbData={seo.breadcrumbSchema}
        faqData={seo.faqSchema}
        reviewData={seo.reviewSchema}
      />

      {/* Breadcrumbs */}
      <div className="bg-white border-b-2 border-outback-charcoal/10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap overflow-hidden">
            <Link to="/" className="hover:text-outback-red transition-colors shrink-0">Home</Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <Link to="/shop" className="hover:text-outback-red transition-colors shrink-0">Shop</Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <span className="text-outback-charcoal font-medium truncate">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Gallery + Info */}
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
            <ProductGallery product={product} badges={badges} />
            <ProductDownloads product={product} specGroups={specGroups} warranty={warranty} description={description} />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:sticky lg:top-28 lg:self-start space-y-5">
            <div className="bg-white border-2 border-outback-charcoal/10 p-5 md:p-6">
              <ProductHeader product={product} badges={badges} />
              <ProductPriceSummary product={product} />
            </div>
            <ZipDeliveryCalculator zipCode={zipCode} setZipCode={setZipCode} price={price} />
            <ProductInfoPanel product={product} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="lg:col-start-1 space-y-3">
            <ProductShareWishlist product={product} />
            <ProductDeliveryInfo product={product} zipCode={zipCode} />
          </motion.div>
        </div>
      </div>

      {/* Trust Cards */}
      <div className="max-w-7xl mx-auto px-4 pb-6">
        <TrustCards cards={trustCards} />
      </div>

      {/* Customization CTA */}
      <div className="max-w-7xl mx-auto px-4 pb-10">
        <CustomizationCTA productName={product.name} />
      </div>

      {/* Included Documentation */}
      <div className="max-w-7xl mx-auto px-4 pb-10">
        <DocumentationIncluded product={product} specGroups={specGroups} warranty={warranty} description={description} sitePrep={sitePrep} />
      </div>

      {/* Plans, Drawings & Engineering Documents */}
      <div className="max-w-7xl mx-auto px-4 pb-10">
        <div className="bg-white border-2 border-outback-charcoal/10 p-6 md:p-8">
          <div className="flex items-center gap-2 mb-5">
            <FileText className="w-5 h-5 text-outback-red" />
            <h2 className="font-heading font-black text-lg md:text-xl uppercase text-outback-charcoal">Plans, Drawings & Engineering Documents</h2>
          </div>
          <PlansDrawings plans={plans} product={product} specGroups={specGroups} warranty={warranty} description={description} sitePrep={sitePrep} />
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <Tabs defaultValue="description" className="bg-white border-2 border-outback-charcoal/10 overflow-hidden">
          <TabsList className="w-full justify-start bg-outback-concrete rounded-none border-b-2 border-outback-charcoal/10 h-auto p-0 overflow-x-auto flex-nowrap">
            {TAB_LIST.map(tab => (
              <TabsTrigger
                key={tab}
                value={tab.toLowerCase().replace(/\s+/g, '-')}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-outback-red data-[state=active]:bg-white px-4 md:px-6 py-4 font-heading font-bold text-xs uppercase tracking-wider whitespace-nowrap"
              >
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="description" className="p-6 md:p-8"><DescriptionTab description={description} /></TabsContent>
          <TabsContent value="specifications" className="p-6 md:p-8"><SpecificationsTab product={product} specGroups={specGroups} /></TabsContent>
          <TabsContent value="downloads" className="p-6 md:p-8"><DownloadsTab downloads={downloads} product={product} specGroups={specGroups} warranty={warranty} description={description} sitePrep={sitePrep} plans={plans} /></TabsContent>
          <TabsContent value="site-prep" className="p-6 md:p-8"><SitePrepTab sitePrep={sitePrep} /></TabsContent>
          <TabsContent value="delivery" className="p-6 md:p-8"><DeliveryTab product={product} /></TabsContent>
          <TabsContent value="warranty" className="p-6 md:p-8"><WarrantyTab warranty={warranty} /></TabsContent>
          <TabsContent value="reviews" className="p-6 md:p-8"><ReviewsTab product={product} /></TabsContent>
          <TabsContent value="faqs" className="p-6 md:p-8"><FAQTab faqs={faqs} /></TabsContent>
        </Tabs>
      </div>

      {/* Recommended Products */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <RecommendedProducts
          product={product}
          related={recommended.related}
          similar={recommended.similar}
          frequentlyBought={recommended.frequentlyBought}
        />
      </div>
    </div>
  );
}