import React from 'react';
import HeroSection from '@/components/home/HeroSection';
import TrustCarousel from '@/components/home/TrustCarousel';
import AboutSection from '@/components/home/AboutSection';
import TrustBar from '@/components/home/TrustBar';
import CategoriesSection from '@/components/home/CategoriesSection';
import HowItWorks from '@/components/home/HowItWorks';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import StatsSection from '@/components/home/StatsSection';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import TrustedBySection from '@/components/home/TrustedBySection';
import FAQSection from '@/components/home/FAQSection';
import ContainerFinder from '@/components/home/ContainerFinder';
import CTASection from '@/components/home/CTASection';
import ContainersInfoSection from '@/components/home/ContainersInfoSection';
import NewsletterSection from '@/components/home/NewsletterSection';
import BlogSection from '@/components/home/BlogSection';
import TrustSignalsSection from '@/components/home/TrustSignalsSection';

const HERO_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/22d1476fd_generated_image.png';
const YARD_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/1d15e026f_generated_image.png';
const CTA_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/b71bbd95f_generated_image.png';
const DELIVERY_TRUCK_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/2a769865f_generated_image.png';
const STATS_BG_IMAGE = 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9d50fcaa1_generated_image.png';

// Unique generated cover images — one per category, all professionally branded.
// These take priority over auto-selected product images for consistent, distinct covers.
const CATEGORY_IMAGES = {
  'shipping-containers': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/0231d947b_generated_image.png',
  'container-homes': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/831f722bb_generated_image.png',
  'container-offices': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9ae64b56b_generated_image.png',
  'container-pools': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/61bfdd4b8_generated_image.png',
  'refrigerated-containers': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/5b95cc833_generated_image.png',
  'open-side': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/80a71f540_generated_image.png',
  'double-door-containers': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/1f65f19e5_generated_image.png',
  'custom-containers': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/1727925c9_generated_image.png',
};

export default function Home() {
  return (
    <div>
      <HeroSection heroImage={HERO_IMAGE} />
      <TrustCarousel />
      <AboutSection aboutImage={YARD_IMAGE} />
      <TrustBar />
      <CategoriesSection categoryImages={CATEGORY_IMAGES} />
      <HowItWorks />
      <ContainerFinder />
      <FeaturedProducts />
      <WhyChooseUs sectionImage={DELIVERY_TRUCK_IMAGE} />
      <StatsSection bgImage={STATS_BG_IMAGE} />
      <TestimonialsSection />
      <TrustedBySection />
      <ContainersInfoSection image={CATEGORY_IMAGES['shipping-containers']} />
      <FAQSection />
      <CTASection bgImage={CTA_IMAGE} />
      <NewsletterSection />
      <BlogSection />
      <TrustSignalsSection />
    </div>
  );
}