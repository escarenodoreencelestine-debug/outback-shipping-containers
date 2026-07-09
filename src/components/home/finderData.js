import {
  Package, Home, Building2, Waves, Wrench, Sparkles, Truck, DollarSign,
  Ruler, Check, Zap, MapPin, Sun, Flame, Cpu, Users, Droplets,
  Crown, HelpCircle, Utensils, Bath, Bed, Wifi, Shield, Eye, Lightbulb,
  Filter, ArrowUp, Snowflake, Sofa, Star, RefreshCw,
} from 'lucide-react';

export const CATEGORIES = [
  { value: 'shipping', label: 'Shipping Container', icon: Package, description: 'Standard Conex boxes for storage, transport, or modification' },
  { value: 'home', label: 'Container Home', icon: Home, description: 'Custom living spaces — ADUs, tiny homes, full residences' },
  { value: 'office', label: 'Container Office', icon: Building2, description: 'Mobile or permanent workspaces for any site' },
  { value: 'pool', label: 'Container Pool', icon: Waves, description: 'Premium shipping container swimming pools' },
];

const BUDGET_QUESTION = {
  key: 'budget', type: 'single', question: 'What is your budget?', icon: DollarSign,
  options: [
    { label: 'Under $3,000', value: 'under_3k', icon: DollarSign },
    { label: '$3,000 – $10,000', value: '3k_10k', icon: DollarSign },
    { label: '$10,000 – $50,000', value: '10k_50k', icon: DollarSign },
    { label: '$50,000+', value: '50k_plus', icon: Crown },
    { label: 'No Budget Limit', value: 'none', icon: HelpCircle },
  ],
};

export const QUESTION_SETS = {
  shipping: [
    {
      key: 'condition', type: 'single', question: 'What condition do you need?', icon: Sparkles,
      options: [
        { label: 'New One-Trip', value: 'New', icon: Sparkles },
        { label: 'Used', value: 'Used', icon: Package },
        { label: 'Refurbished', value: 'Refurbished', icon: Wrench },
        { label: 'No Preference', value: 'either', icon: HelpCircle },
      ],
    },
    {
      key: 'containerType', type: 'single', question: 'Which container type?', icon: Package,
      options: [
        { label: 'Standard', value: 'standard', icon: Package },
        { label: 'High Cube', value: 'high_cube', icon: Ruler },
        { label: 'Double Door', value: 'double_door', icon: Package },
        { label: 'Open Side', value: 'open_side', icon: Package },
        { label: 'Refrigerated', value: 'refrigerated', icon: Snowflake },
        { label: 'Open Top', value: 'open_top', icon: Package },
      ],
    },
    {
      key: 'size', type: 'single', question: 'What size?', icon: Ruler,
      options: [
        { label: '10FT', value: '10FT', icon: Ruler },
        { label: '20FT', value: '20FT', icon: Ruler },
        { label: '40FT', value: '40FT', icon: Ruler },
        { label: '45FT', value: '45FT', icon: Ruler },
        { label: 'No Preference', value: 'either', icon: HelpCircle },
      ],
    },
    {
      key: 'primaryUse', type: 'single', question: 'What is the primary use?', icon: Building2,
      options: [
        { label: 'On-Site Storage', value: 'storage', icon: Package },
        { label: 'Shipping & Transport', value: 'shipping', icon: Truck },
        { label: 'Workspace', value: 'workspace', icon: Building2 },
        { label: 'Modification Project', value: 'modification', icon: Wrench },
      ],
    },
    {
      key: 'quantity', type: 'single', question: 'How many containers?', icon: Package,
      options: [
        { label: '1 Container', value: '1' },
        { label: '2–3 Containers', value: '2-3' },
        { label: '4–10 Containers', value: '4-10' },
        { label: '10+ Containers', value: '10+' },
      ],
    },
    BUDGET_QUESTION,
    {
      key: 'zipCode', type: 'text', question: 'Delivery ZIP Code', icon: MapPin,
      placeholder: 'Enter ZIP for delivery estimate',
    },
  ],
  home: [
    {
      key: 'projectType', type: 'single', question: 'What type of project?', icon: Home,
      options: [
        { label: 'Single Container', value: 'single', icon: Package },
        { label: 'Multi-Container', value: 'multi', icon: Building2 },
        { label: 'Not Sure Yet', value: 'unsure', icon: HelpCircle },
      ],
    },
    {
      key: 'usage', type: 'single', question: 'How will you use it?', icon: Home,
      options: [
        { label: 'Permanent Residence', value: 'permanent', icon: Home },
        { label: 'Vacation Home', value: 'vacation', icon: Sun },
        { label: 'Airbnb / Rental', value: 'airbnb', icon: DollarSign },
        { label: 'Guest House', value: 'guest', icon: Users },
        { label: 'Home Office', value: 'office', icon: Building2 },
        { label: 'Rental Property', value: 'rental', icon: DollarSign },
      ],
    },
    {
      key: 'size', type: 'single', question: 'What size?', icon: Ruler,
      options: [
        { label: '20FT', value: '20FT', icon: Ruler },
        { label: '40FT', value: '40FT', icon: Ruler },
        { label: 'Multiple Containers', value: 'multi', icon: Building2 },
      ],
    },
    {
      key: 'bedrooms', type: 'single', question: 'How many bedrooms?', icon: Bed,
      options: [
        { label: 'Studio', value: 'studio', icon: Home },
        { label: '1 Bedroom', value: '1', icon: Bed },
        { label: '2 Bedrooms', value: '2', icon: Bed },
        { label: '3 Bedrooms', value: '3', icon: Bed },
        { label: '4+ Bedrooms', value: '4+', icon: Building2 },
      ],
    },
    {
      key: 'bathrooms', type: 'single', question: 'How many bathrooms?', icon: Bath,
      options: [
        { label: '1 Bathroom', value: '1', icon: Bath },
        { label: '2 Bathrooms', value: '2', icon: Bath },
        { label: '3+ Bathrooms', value: '3+', icon: Bath },
        { label: 'No Preference', value: 'either', icon: HelpCircle },
      ],
    },
    {
      key: 'stories', type: 'single', question: 'How many stories?', icon: Building2,
      options: [
        { label: 'Single Story', value: '1', icon: Building2 },
        { label: 'Two Stories', value: '2', icon: ArrowUp },
        { label: 'No Preference', value: 'either', icon: HelpCircle },
      ],
    },
    {
      key: 'insulation', type: 'single', question: 'Insulation level?', icon: Snowflake,
      options: [
        { label: 'Standard', value: 'standard', icon: Snowflake },
        { label: 'Spray Foam', value: 'spray', icon: Droplets },
        { label: 'Premium / Off-Grid', value: 'premium', icon: Crown },
        { label: 'No Preference', value: 'either', icon: HelpCircle },
      ],
    },
    {
      key: 'features', type: 'multi', question: 'Which features do you need?', icon: Zap,
      options: [
        { label: 'Full Kitchen', value: 'kitchen', icon: Utensils },
        { label: 'Bathroom', value: 'bathroom', icon: Bath },
        { label: 'Living Room', value: 'living', icon: Sofa },
        { label: 'Laundry Room', value: 'laundry', icon: RefreshCw },
        { label: 'Balcony', value: 'balcony', icon: Home },
        { label: 'Rooftop Deck', value: 'rooftop', icon: Sun },
        { label: 'Solar System', value: 'solar', icon: Sun },
        { label: 'Air Conditioning', value: 'ac', icon: Snowflake },
        { label: 'Heating', value: 'heating', icon: Flame },
        { label: 'Smart Home', value: 'smart', icon: Cpu },
      ],
    },
    {
      key: 'finishLevel', type: 'single', question: 'What finish level?', icon: Sparkles,
      options: [
        { label: 'Basic', value: 'basic', icon: Package },
        { label: 'Standard', value: 'standard', icon: Check },
        { label: 'Premium', value: 'premium', icon: Sparkles },
        { label: 'Luxury', value: 'luxury', icon: Crown },
      ],
    },
    BUDGET_QUESTION,
  ],
  office: [
    {
      key: 'size', type: 'single', question: 'What office size?', icon: Ruler,
      options: [
        { label: '10FT', value: '10FT', icon: Ruler },
        { label: '20FT', value: '20FT', icon: Ruler },
        { label: '40FT', value: '40FT', icon: Ruler },
        { label: 'Custom Size', value: 'custom', icon: Wrench },
      ],
    },
    {
      key: 'workstations', type: 'single', question: 'How many workstations?', icon: Users,
      options: [
        { label: '1–2', value: '1-2', icon: Users },
        { label: '3–4', value: '3-4', icon: Users },
        { label: '5–8', value: '5-8', icon: Users },
        { label: '8+', value: '8+', icon: Users },
      ],
    },
    {
      key: 'rooms', type: 'multi', question: 'Which rooms do you need?', icon: Building2,
      options: [
        { label: 'Reception Area', value: 'reception', icon: Building2 },
        { label: 'Conference Room', value: 'conference', icon: Users },
        { label: 'Bathroom', value: 'bathroom', icon: Bath },
        { label: 'Kitchenette', value: 'kitchenette', icon: Utensils },
      ],
    },
    {
      key: 'features', type: 'multi', question: 'Which features?', icon: Zap,
      options: [
        { label: 'Air Conditioning', value: 'ac', icon: Snowflake },
        { label: 'Electrical Package', value: 'electrical', icon: Zap },
        { label: 'Internet Cabling', value: 'internet', icon: Wifi },
        { label: 'Windows', value: 'windows', icon: Eye },
        { label: 'Security Package', value: 'security', icon: Shield },
        { label: 'Exterior Branding', value: 'branding', icon: Star },
      ],
    },
    BUDGET_QUESTION,
    {
      key: 'zipCode', type: 'text', question: 'Delivery ZIP Code', icon: MapPin,
      placeholder: 'Enter ZIP for delivery estimate',
    },
  ],
  pool: [
    {
      key: 'length', type: 'single', question: 'What pool length?', icon: Ruler,
      options: [
        { label: '20FT', value: '20FT', icon: Ruler },
        { label: '40FT', value: '40FT', icon: Ruler },
        { label: 'Custom Length', value: 'custom', icon: Wrench },
      ],
    },
    {
      key: 'depth', type: 'single', question: 'What pool depth?', icon: Droplets,
      options: [
        { label: 'Shallow (4ft)', value: 'shallow', icon: Droplets },
        { label: 'Standard (5ft)', value: 'standard', icon: Droplets },
        { label: 'Deep (6ft)', value: 'deep', icon: Droplets },
        { label: 'Custom Depth', value: 'custom', icon: Wrench },
      ],
    },
    {
      key: 'finish', type: 'single', question: 'Pool finish?', icon: Sparkles,
      options: [
        { label: 'Fiberglass', value: 'fiberglass', icon: Waves },
        { label: 'Stainless Steel', value: 'stainless', icon: Shield },
      ],
    },
    {
      key: 'system', type: 'single', question: 'Water system?', icon: Waves,
      options: [
        { label: 'Saltwater', value: 'saltwater', icon: Waves },
        { label: 'Chlorine', value: 'chlorine', icon: Droplets },
      ],
    },
    {
      key: 'features', type: 'multi', question: 'Which features?', icon: Zap,
      options: [
        { label: 'Pool Heater', value: 'heater', icon: Flame },
        { label: 'LED Lighting', value: 'led', icon: Lightbulb },
        { label: 'Automatic Cover', value: 'cover', icon: Shield },
        { label: 'Glass Viewing Panel', value: 'glass', icon: Eye },
        { label: 'Jacuzzi Jets', value: 'jacuzzi', icon: Waves },
        { label: 'Filtration Package', value: 'filtration', icon: Filter },
        { label: 'Waterfall Feature', value: 'waterfall', icon: Waves },
        { label: 'Stairs', value: 'stairs', icon: ArrowUp },
        { label: 'Decking', value: 'decking', icon: Home },
        { label: 'Outdoor Shower', value: 'shower', icon: Droplets },
      ],
    },
    BUDGET_QUESTION,
  ],
};