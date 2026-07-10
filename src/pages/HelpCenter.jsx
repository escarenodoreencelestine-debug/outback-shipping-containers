import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Phone, Mail, FileText, Truck, CreditCard, RotateCcw, ArrowRight } from 'lucide-react';

const TOPICS = [
  { icon: FileText, title: 'Ordering', desc: 'How to place orders, payment methods, and order tracking.', link: '/faq' },
  { icon: Truck, title: 'Delivery', desc: 'Shipping timelines, site preparation, and delivery process.', link: '/delivery' },
  { icon: CreditCard, title: 'Financing', desc: 'Payment plans, application process, and eligibility.', link: '/financing' },
  { icon: RotateCcw, title: 'Returns', desc: 'Return policy, refund process, and condition disputes.', link: '/refund-policy' },
  { icon: HelpCircle, title: 'FAQ', desc: 'Answers to the most commonly asked questions.', link: '/faq' },
  { icon: Phone, title: 'Contact Support', desc: 'Speak directly with our container specialists.', link: '/contact' },
];

export default function HelpCenter() {
  return (
    <div className="bg-outback-concrete min-h-screen">
      <div className="bg-outback-charcoal py-16 md:py-24">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <span className="font-mono text-xs text-outback-red font-semibold tracking-widest uppercase">We're Here to Help</span>
          <h1 className="font-heading font-black text-4xl md:text-6xl uppercase text-white mt-4">Help Center</h1>
          <p className="text-white/60 mt-4 max-w-xl mx-auto">Find answers, guides, and support resources for your container purchase.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOPICS.map(topic => (
            <Link key={topic.title} to={topic.link} className="group bg-white rounded-none border-2 border-transparent hover:border-outback-charcoal/20 p-6 transition-all">
              <div className="w-12 h-12 bg-outback-red/10 group-hover:bg-outback-red rounded-none flex items-center justify-center mb-4 transition-colors">
                <topic.icon className="w-5 h-5 text-outback-red group-hover:text-white transition-colors" />
              </div>
              <h3 className="font-heading font-bold text-base uppercase text-outback-charcoal group-hover:text-outback-red transition-colors">{topic.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{topic.desc}</p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-outback-red mt-3">Learn More <ArrowRight className="w-3 h-3" /></span>
            </Link>
          ))}
        </div>

        <div className="mt-12 bg-white rounded-none border-2 border-outback-charcoal/10 p-8 text-center">
          <h2 className="font-heading font-bold text-xl uppercase text-outback-charcoal mb-2">Need Immediate Help?</h2>
          <p className="text-muted-foreground text-sm mb-4">Call us at <a href="tel:+18001234567" className="text-outback-red font-medium">1-800-123-4567</a> or email <a href="mailto:sales@outbackshippingcontainers.com" className="text-outback-red font-medium">sales@outbackshippingcontainers.com</a></p>
        </div>
      </div>
    </div>
  );
}