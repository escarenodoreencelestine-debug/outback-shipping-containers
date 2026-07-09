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

const CATEGORY_IMAGES = {
  '20ft-containers': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/369dbed0f_generated_a544d17c.png',
  '40ft-containers': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/141271bf7_generated_39935489.png',
  'container-offices': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/6e9790741_generated_54523d09.png',
  'container-homes': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/7bedb2958_generated_3de7fbe4.png',
  'reefer': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/e626c3074_generated_4cef5cb8.png',
  'container-pools': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/5785fc133_generated_2b05b5f8.png',
  'open-side': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/9b4c0ead1_generated_70333b4a.png',
  'high-cube': 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/141271bf7_generated_39935489.png',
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
      <ContainersInfoSection image={CATEGORY_IMAGES['40ft-containers']} />
      <FAQSection />
      <CTASection bgImage={CTA_IMAGE} />
      <NewsletterSection />
      <BlogSection />
      <TrustSignalsSection />
    </div>
  );
}