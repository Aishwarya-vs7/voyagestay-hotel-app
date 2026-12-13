import type { StaticImageData } from 'next/image';

import heroResortBanner from '@/src/assets/images/hero_resort_banner_1797177263125.jpg';
import hotelAzureBay from '@/src/assets/images/hotel_azure_bay_1797177263296.jpg';
import hotelGrandMarina from '@/src/assets/images/hotel_grand_marina_1797177264112.jpg';
import hotelVillaSolis from '@/src/assets/images/hotel_villa_solis_1797177263898.jpg';
import destJaipurPalace from '@/src/assets/images/dest_jaipur_palace_1797177264382.jpg';
import hotelOceanSuite from '@/src/assets/images/hotel_ocean_suite_1797177264711.jpg';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'AED';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rateFromUSD: number;
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', rateFromUSD: 1, label: 'USD · EN' },
  INR: { code: 'INR', symbol: '₹', rateFromUSD: 84, label: 'INR · EN' },
  EUR: { code: 'EUR', symbol: '€', rateFromUSD: 0.92, label: 'EUR · EN' },
  AED: { code: 'AED', symbol: 'AED ', rateFromUSD: 3.67, label: 'AED · EN' },
};

export function formatMoney(amountUSD: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  const converted = Math.round(amountUSD * cfg.rateFromUSD);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}

export interface RoomPlan {
  id: string;
  name: string;
  subtitle: string;
  badge?: string;
  badgeTone?: 'popular' | 'deal';
  originalPricePerNight?: number;
  pricePerNight: number;
  taxesPerNight: number;
  freeCancellationText: string;
  isPrimaryCta?: boolean;
}

export interface RoomCategory {
  id: string;
  name: string;
  sizeText: string;
  bedText: string;
  image: StaticImageData;
  imageAlt: string;
  highlighted?: boolean;
  plans: RoomPlan[];
}

export interface HotelReview {
  quote: string;
  author: string;
  dateLabel: string;
  rating: number;
}

export interface Hotel {
  slug: string;
  name: string;
  cityKey: 'Goa' | 'Jaipur' | 'Munnar' | 'Dubai' | 'Bali';
  cityLabel: string;
  area: string;
  address: string;
  distanceText: string;
  starCategory: 3 | 4 | 5;
  propertyType: 'Hotel' | 'Resort' | 'Villa' | 'Homestay';
  rating: number;
  ratingLabel: string;
  reviewCount: number;
  originalPrice: number;
  pricePerNight: number;
  taxesPerNight: number;
  badge?: string;
  badgeTone?: 'deal' | 'success';
  amenities: string[];
  cancellationPolicy: string;
  freeCancellation: boolean;
  payAtProperty?: boolean;
  trending?: boolean;
  heroImage: StaticImageData;
  galleryImages: { src: StaticImageData; alt: string; caption: string }[];
  highlights: string[];
  topAmenities: { icon: string; label: string }[];
  locationSummary: string;
  coordinates: { x: number; y: number };
  review: HotelReview;
  rooms: RoomCategory[];
}

export interface DestinationItem {
  id: string;
  cityKey: 'Goa' | 'Jaipur' | 'Munnar' | 'Dubai' | 'Bali';
  name: string;
  searchValue: string;
  propertyCount: number;
  startingPrice: number;
  image?: StaticImageData;
  imageAlt: string;
  scenicTag?: string;
}

export interface PromoOffer {
  code: string;
  tag: string;
  tagTone: 'deal' | 'bank' | 'first';
  title: string;
  description: string;
  icon: 'beach' | 'card' | 'breakfast';
  discountType: 'percent' | 'flat';
  discountValue: number;
  maxDiscountUSD?: number;
}

export type TripStatus = 'upcoming' | 'completed' | 'cancelled';

export interface TripRecord {
  id: string;
  bookingId: string;
  hotelSlug: string;
  hotelName: string;
  hotelImage: StaticImageData;
  locationLabel: string;
  roomSummary: string;
  checkInISO: string;
  checkOutISO: string;
  nights: number;
  adults: number;
  childrenCount: number;
  roomsCount: number;
  guestTitle: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string[];
  promoCode?: string;
  discountUSD: number;
  taxesUSD: number;
  totalPaidUSD: number;
  status: TripStatus;
  freeCancellationDeadline: string;
  refundAmountUSD?: number;
}

export const HERO_BANNER_IMAGE = heroResortBanner;

export const DESTINATIONS: DestinationItem[] = [
  {
    id: 'goa',
    cityKey: 'Goa',
    name: 'Goa',
    searchValue: 'Goa, India',
    propertyCount: 1240,
    startingPrice: 68,
    image: hotelAzureBay,
    imageAlt: 'Goa palm beach and beachfront villas',
  },
  {
    id: 'jaipur',
    cityKey: 'Jaipur',
    name: 'Jaipur',
    searchValue: 'Jaipur, Rajasthan',
    propertyCount: 680,
    startingPrice: 54,
    image: destJaipurPalace,
    imageAlt: 'Jaipur heritage palace hotel courtyard',
  },
  {
    id: 'munnar',
    cityKey: 'Munnar',
    name: 'Munnar',
    searchValue: 'Munnar, Kerala',
    propertyCount: 410,
    startingPrice: 49,
    imageAlt: 'Munnar misty tea hills in the Western Ghats',
    scenicTag: 'Western Ghats · 1,600m',
  },
  {
    id: 'dubai',
    cityKey: 'Dubai',
    name: 'Dubai',
    searchValue: 'Dubai, UAE',
    propertyCount: 1920,
    startingPrice: 115,
    image: hotelGrandMarina,
    imageAlt: 'Dubai Marina luxury waterfront',
  },
  {
    id: 'bali',
    cityKey: 'Bali',
    name: 'Bali',
    searchValue: 'Ubud, Bali',
    propertyCount: 1450,
    startingPrice: 72,
    image: heroResortBanner,
    imageAlt: 'Bali infinity pool over ocean and tropical coast',
  },
];

export const SEARCH_CITY_OPTIONS = [
  { label: 'Goa, India', cityKey: 'Goa' as const, staysLabel: '1,240 stays' },
  { label: 'Jaipur, Rajasthan', cityKey: 'Jaipur' as const, staysLabel: '680 stays' },
  { label: 'Munnar, Kerala', cityKey: 'Munnar' as const, staysLabel: '410 stays' },
  { label: 'Dubai, UAE', cityKey: 'Dubai' as const, staysLabel: '1,920 stays' },
  { label: 'Ubud, Bali', cityKey: 'Bali' as const, staysLabel: '1,450 stays' },
];

export const PROMO_OFFERS: PromoOffer[] = [
  {
    code: 'STAY20',
    tag: 'LIMITED DEAL',
    tagTone: 'deal',
    title: 'Flat 20% Off Beach Resorts',
    description: 'Save up to $180 on 2+ night coastal bookings in Goa & Bali.',
    icon: 'beach',
    discountType: 'percent',
    discountValue: 20,
    maxDiscountUSD: 180,
  },
  {
    code: 'HDFC15',
    tag: 'BANK OFFER',
    tagTone: 'bank',
    title: '15% Instant Card Discount',
    description: 'Valid on Visa Signature & HDFC Credit Cards above $150.',
    icon: 'card',
    discountType: 'percent',
    discountValue: 15,
    maxDiscountUSD: 160,
  },
  {
    code: 'WELCOME25',
    tag: 'FIRST BOOKING',
    tagTone: 'first',
    title: 'Complimentary Breakfast',
    description: 'Free breakfast upgrade + $25 off on 4-Star & 5-Star city stays.',
    icon: 'breakfast',
    discountType: 'flat',
    discountValue: 25,
    maxDiscountUSD: 25,
  },
];

export const HOTELS: Hotel[] = [
  {
    slug: 'azure-bay-resort-spa',
    name: 'The Azure Bay Resort & Spa',
    cityKey: 'Goa',
    cityLabel: 'Goa, India',
    area: 'Candolim',
    address: 'Candolim Beach Road, North Goa',
    distanceText: 'Candolim · 0.4 km from Candolim Beach',
    starCategory: 5,
    propertyType: 'Resort',
    rating: 4.8,
    ratingLabel: 'Excellent',
    reviewCount: 1420,
    originalPrice: 300,
    pricePerNight: 240,
    taxesPerNight: 38,
    badge: 'SAVE 20% TODAY',
    badgeTone: 'deal',
    amenities: ['Free Wi-Fi', 'Swimming Pool', 'Infinity Pool', 'Free Breakfast', 'Spa', 'Free Cancellation'],
    cancellationPolicy: 'Free Cancellation till 13 Aug',
    freeCancellation: true,
    trending: true,
    heroImage: hotelAzureBay,
    galleryImages: [
      { src: hotelAzureBay, alt: 'The Azure Bay Resort & Spa beachfront pool', caption: 'Beachfront Infinity Pool & Coastal Pavilions' },
      { src: hotelOceanSuite, alt: 'Ocean View Suite interior', caption: 'Ocean View Suite with Private Balcony' },
      { src: heroResortBanner, alt: 'Sunset infinity deck overlooking the Arabian Sea', caption: 'Sunset Horizon Terrace' },
      { src: hotelVillaSolis, alt: 'Courtyard spa garden lounge', caption: 'Ayurvedic Courtyard & Plunge Deck' },
      { src: hotelGrandMarina, alt: 'Evening dining terrace overlooking water', caption: 'Lantern Waterfront Dining Pavilion' },
    ],
    highlights: ['Free Cancellation', 'Private Beach Access'],
    topAmenities: [
      { icon: 'wifi', label: 'High-speed Wi-Fi' },
      { icon: 'pool', label: 'Infinity Pool' },
      { icon: 'spa', label: 'Ayurvedic Spa' },
      { icon: 'restaurant', label: '3 Restaurants' },
    ],
    locationSummary: '400m walk to Candolim Beach, 15 min drive to Fort Aguada, 45 min from Mopa International Airport.',
    coordinates: { x: 34, y: 58 },
    review: {
      quote: 'Spotless ocean-view suites, attentive staff, and transparent breakfast options. Check-in took under two minutes.',
      author: 'Meera K.',
      dateLabel: 'Verified Stay (August)',
      rating: 4.9,
    },
    rooms: [
      {
        id: 'deluxe-king',
        name: 'Deluxe King',
        sizeText: '420 sq ft · Garden View',
        bedText: '1 King Bed',
        image: hotelOceanSuite,
        imageAlt: 'Deluxe King Room',
        plans: [
          {
            id: 'deluxe-room-only',
            name: 'Room Only',
            subtitle: 'Free Cancellation till 13 Aug',
            pricePerNight: 198,
            taxesPerNight: 32,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: false,
          },
          {
            id: 'deluxe-breakfast',
            name: 'Breakfast Included',
            subtitle: 'Daily buffet breakfast for 2 + Free Cancellation',
            badge: 'POPULAR',
            badgeTone: 'popular',
            pricePerNight: 224,
            taxesPerNight: 35,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
      {
        id: 'ocean-view-suite',
        name: 'Ocean View Suite',
        sizeText: '680 sq ft · Panoramic Balcony',
        bedText: '1 King Bed + Lounge',
        image: hotelAzureBay,
        imageAlt: 'Ocean View Suite',
        highlighted: true,
        plans: [
          {
            id: 'ocean-suite-lounge',
            name: 'Breakfast Included + Lounge Access',
            subtitle: 'Free Cancellation till 13 Aug · Late Check-out 2 PM',
            badge: 'SAVE 20%',
            badgeTone: 'deal',
            originalPricePerNight: 300,
            pricePerNight: 240,
            taxesPerNight: 38,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
      {
        id: 'club-room',
        name: 'Club Room',
        sizeText: '510 sq ft · Poolside Terrace',
        bedText: '1 King or 2 Twin Beds',
        image: hotelVillaSolis,
        imageAlt: 'Club Room',
        plans: [
          {
            id: 'club-transfer',
            name: 'Breakfast & Airport Transfer Included',
            subtitle: 'Free Cancellation till 13 Aug',
            pricePerNight: 268,
            taxesPerNight: 42,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'villa-solis-boutique-retreat',
    name: 'Villa Solis Boutique Retreat',
    cityKey: 'Goa',
    cityLabel: 'Goa, India',
    area: 'Assagao',
    address: 'Boutta Waddo, Assagao, North Goa',
    distanceText: 'Assagao · 1.8 km from Vagator Beach',
    starCategory: 4,
    propertyType: 'Villa',
    rating: 4.6,
    ratingLabel: 'Excellent',
    reviewCount: 640,
    originalPrice: 195,
    pricePerNight: 156,
    taxesPerNight: 24,
    badge: 'BREAKFAST INCLUDED',
    badgeTone: 'success',
    amenities: ['Plunge Pool', 'Swimming Pool', 'Free Wi-Fi', 'Free Breakfast', 'Spa', 'Free Cancellation'],
    cancellationPolicy: 'Free Cancellation · Pay at Property',
    freeCancellation: true,
    payAtProperty: true,
    trending: true,
    heroImage: hotelVillaSolis,
    galleryImages: [
      { src: hotelVillaSolis, alt: 'Villa Solis Boutique Courtyard and plunge pool', caption: 'Private Courtyard & Stone Plunge Pool' },
      { src: hotelOceanSuite, alt: 'Sunlit teakwood bedroom suite', caption: 'Teakwood Veranda Suite' },
      { src: hotelAzureBay, alt: 'Resort garden terrace', caption: 'Morning Breakfast Veranda' },
      { src: heroResortBanner, alt: 'Coastal sunset view nearby', caption: 'Vagator Clifftop Horizon' },
    ],
    highlights: ['Free Cancellation', 'Pay at Property'],
    topAmenities: [
      { icon: 'wifi', label: 'High-speed Wi-Fi' },
      { icon: 'pool', label: 'Private Plunge Pool' },
      { icon: 'spa', label: 'Garden Spa' },
      { icon: 'restaurant', label: 'Artisanal Kitchen' },
    ],
    locationSummary: 'Tucked in Assagao palm groves, 6 min drive to Vagator Beach and 10 min to Anjuna.',
    coordinates: { x: 26, y: 34 },
    review: {
      quote: 'Quiet botanical courtyard with warm Goan hospitality and freshly cooked breakfast served by the pool.',
      author: 'Rohan D.',
      dateLabel: 'Verified Stay (July)',
      rating: 4.7,
    },
    rooms: [
      {
        id: 'courtyard-villa',
        name: 'Courtyard Plunge Villa',
        sizeText: '540 sq ft · Private Garden',
        bedText: '1 King Bed',
        image: hotelVillaSolis,
        imageAlt: 'Courtyard Plunge Villa',
        highlighted: true,
        plans: [
          {
            id: 'villa-breakfast',
            name: 'Breakfast Included',
            subtitle: 'Made-to-order breakfast + Free Cancellation',
            badge: 'POPULAR',
            badgeTone: 'popular',
            originalPricePerNight: 195,
            pricePerNight: 156,
            taxesPerNight: 24,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
      {
        id: 'veranda-suite',
        name: 'Veranda Pool Suite',
        sizeText: '640 sq ft · Shaded Colonnade',
        bedText: '1 King Bed + Daybed',
        image: hotelOceanSuite,
        imageAlt: 'Veranda Pool Suite',
        plans: [
          {
            id: 'veranda-all-day',
            name: 'Breakfast & Spa Credit Included',
            subtitle: 'Free Cancellation · Pay at Property available',
            pricePerNight: 188,
            taxesPerNight: 28,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'palm-crest-oceanfront-suites',
    name: 'Palm Crest Oceanfront Suites',
    cityKey: 'Goa',
    cityLabel: 'Goa, India',
    area: 'Baga',
    address: 'Calangute-Baga Coastal Lane, North Goa',
    distanceText: 'Baga · 0.2 km from Baga Beach',
    starCategory: 5,
    propertyType: 'Hotel',
    rating: 4.7,
    ratingLabel: 'Excellent',
    reviewCount: 980,
    originalPrice: 230,
    pricePerNight: 184,
    taxesPerNight: 29,
    amenities: ['Ocean View', 'Swimming Pool', 'Free Wi-Fi', 'Airport Shuttle', 'Free Cancellation'],
    cancellationPolicy: 'Free Cancellation till 13 Aug',
    freeCancellation: true,
    heroImage: hotelOceanSuite,
    galleryImages: [
      { src: hotelOceanSuite, alt: 'Palm Crest Oceanfront Suite balcony', caption: 'Panoramic Sea-View Balcony Suite' },
      { src: heroResortBanner, alt: 'Rooftop ocean infinity pool', caption: 'Oceanfront Infinity Pool' },
      { src: hotelAzureBay, alt: 'Coastal hotel terrace', caption: 'Beachside Lawn & Lounge' },
      { src: hotelGrandMarina, alt: 'Evening terrace dining', caption: 'Sunset Grill Terrace' },
    ],
    highlights: ['Free Cancellation', 'Oceanfront Balconies'],
    topAmenities: [
      { icon: 'wifi', label: 'High-speed Wi-Fi' },
      { icon: 'pool', label: 'Swimming Pool' },
      { icon: 'car', label: 'Airport Shuttle' },
      { icon: 'restaurant', label: 'Ocean Grill' },
    ],
    locationSummary: 'Steps from Baga Beach shoreline, 20 min from Mapusa Market, 50 min from Mopa Airport.',
    coordinates: { x: 48, y: 42 },
    review: {
      quote: 'Unobstructed Arabian Sea views from the balcony and prompt airport shuttle service.',
      author: 'Nadia P.',
      dateLabel: 'Verified Stay (August)',
      rating: 4.8,
    },
    rooms: [
      {
        id: 'ocean-balcony',
        name: 'Sea-View Balcony Suite',
        sizeText: '520 sq ft · Direct Sea View',
        bedText: '1 King Bed',
        image: hotelOceanSuite,
        imageAlt: 'Sea-View Balcony Suite',
        highlighted: true,
        plans: [
          {
            id: 'crest-room-only',
            name: 'Room Only',
            subtitle: 'Free Cancellation till 13 Aug',
            originalPricePerNight: 230,
            pricePerNight: 184,
            taxesPerNight: 29,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
          {
            id: 'crest-breakfast',
            name: 'Breakfast + Airport Shuttle',
            subtitle: 'Buffet breakfast & one-way transfer included',
            badge: 'POPULAR',
            badgeTone: 'popular',
            pricePerNight: 214,
            taxesPerNight: 33,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'casa-miramar-coastal-inn',
    name: 'Casa Miramar Coastal Inn',
    cityKey: 'Goa',
    cityLabel: 'Goa, India',
    area: 'Miramar',
    address: 'Miramar Promenade, Panaji, Goa',
    distanceText: 'Miramar · 0.6 km from Miramar Beach',
    starCategory: 3,
    propertyType: 'Hotel',
    rating: 4.3,
    ratingLabel: 'Very Good',
    reviewCount: 512,
    originalPrice: 140,
    pricePerNight: 112,
    taxesPerNight: 18,
    badge: '2 ROOMS LEFT',
    badgeTone: 'deal',
    amenities: ['Free Wi-Fi', 'Rooftop Cafe', 'Parking', 'Free Cancellation'],
    cancellationPolicy: 'Free Cancellation till 12 Aug',
    freeCancellation: true,
    heroImage: heroResortBanner,
    galleryImages: [
      { src: heroResortBanner, alt: 'Coastal promenade view', caption: 'Miramar Sunset Promenade' },
      { src: hotelOceanSuite, alt: 'Bright coastal twin/king room', caption: 'Coastal Comfort King Room' },
      { src: hotelVillaSolis, alt: 'Garden courtyard cafe', caption: 'Courtyard Espresso Terrace' },
    ],
    highlights: ['Free Cancellation', 'Free Parking'],
    topAmenities: [
      { icon: 'wifi', label: 'Free Wi-Fi' },
      { icon: 'coffee', label: 'Rooftop Cafe' },
      { icon: 'car', label: 'Free Parking' },
      { icon: 'shield', label: '24/7 Front Desk' },
    ],
    locationSummary: '600m from Miramar Beach and 8 min drive to Fontainhas Latin Quarter in Panaji.',
    coordinates: { x: 66, y: 74 },
    review: {
      quote: 'Clean rooms, great value near Panaji, and a breezy rooftop cafe for evening coffee.',
      author: 'Vikram S.',
      dateLabel: 'Verified Stay (July)',
      rating: 4.4,
    },
    rooms: [
      {
        id: 'coastal-king',
        name: 'Coastal Comfort King',
        sizeText: '340 sq ft · City & Palm View',
        bedText: '1 Queen or King Bed',
        image: hotelOceanSuite,
        imageAlt: 'Coastal Comfort King',
        plans: [
          {
            id: 'miramar-std',
            name: 'Room Only',
            subtitle: 'Free Cancellation till 12 Aug',
            originalPricePerNight: 140,
            pricePerNight: 112,
            taxesPerNight: 18,
            freeCancellationText: 'Free Cancellation till 12 Aug',
            isPrimaryCta: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'grand-marina-waterfront',
    name: 'Grand Marina Waterfront',
    cityKey: 'Dubai',
    cityLabel: 'Dubai, UAE',
    area: 'Dubai Marina',
    address: 'Marina Promenade West, Dubai Marina, Dubai',
    distanceText: 'Dubai Marina · 0.3 km from Marina Walk',
    starCategory: 5,
    propertyType: 'Hotel',
    rating: 4.7,
    ratingLabel: 'Excellent',
    reviewCount: 1190,
    originalPrice: 340,
    pricePerNight: 285,
    taxesPerNight: 44,
    amenities: ['Free Wi-Fi', 'Swimming Pool', 'Free Breakfast', 'Spa', 'Free Cancellation'],
    cancellationPolicy: 'Free Cancellation till 13 Aug',
    freeCancellation: true,
    trending: true,
    heroImage: hotelGrandMarina,
    galleryImages: [
      { src: hotelGrandMarina, alt: 'Grand Marina Waterfront facade at twilight', caption: 'Dubai Marina Promenade Facade' },
      { src: hotelOceanSuite, alt: 'Marina Sky Suite bedroom', caption: 'Marina Sky King Suite' },
      { src: heroResortBanner, alt: 'Harbor terrace infinity pool', caption: 'Harbor View Infinity Deck' },
    ],
    highlights: ['Free Cancellation', 'Waterfront Promenade'],
    topAmenities: [
      { icon: 'wifi', label: 'High-speed Wi-Fi' },
      { icon: 'pool', label: 'Harbor Pool' },
      { icon: 'spa', label: 'Luxury Spa' },
      { icon: 'restaurant', label: 'Waterfront Dining' },
    ],
    locationSummary: 'Direct access to Dubai Marina Walk, 5 min to JBR Beach, 25 min to Downtown Dubai.',
    coordinates: { x: 52, y: 46 },
    review: {
      quote: 'Unbeatable marina views at dusk and effortless check-in after a late international flight.',
      author: 'Elena M.',
      dateLabel: 'Verified Stay (May)',
      rating: 4.8,
    },
    rooms: [
      {
        id: 'marina-deluxe',
        name: 'Marina View Deluxe',
        sizeText: '480 sq ft · Harbor Panorama',
        bedText: '1 King Bed',
        image: hotelGrandMarina,
        imageAlt: 'Marina View Deluxe',
        highlighted: true,
        plans: [
          {
            id: 'marina-breakfast',
            name: 'Breakfast Included',
            subtitle: 'International buffet breakfast + Free Cancellation',
            badge: 'POPULAR',
            badgeTone: 'popular',
            originalPricePerNight: 340,
            pricePerNight: 285,
            taxesPerNight: 44,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'amer-heritage-courtyard',
    name: 'Amer Heritage Courtyard',
    cityKey: 'Jaipur',
    cityLabel: 'Jaipur, Rajasthan',
    area: 'Amer Road',
    address: 'Amer Palace Road, Jaipur, Rajasthan',
    distanceText: 'Amer · 1.2 km from Amer Fort',
    starCategory: 5,
    propertyType: 'Resort',
    rating: 4.8,
    ratingLabel: 'Excellent',
    reviewCount: 740,
    originalPrice: 205,
    pricePerNight: 164,
    taxesPerNight: 26,
    badge: 'HERITAGE PICK',
    badgeTone: 'success',
    amenities: ['Free Wi-Fi', 'Swimming Pool', 'Free Breakfast', 'Spa', 'Free Cancellation'],
    cancellationPolicy: 'Free Cancellation till 13 Aug',
    freeCancellation: true,
    heroImage: destJaipurPalace,
    galleryImages: [
      { src: destJaipurPalace, alt: 'Amer Heritage Courtyard reflecting pool', caption: 'Sandstone Reflecting Pool Courtyard' },
      { src: hotelOceanSuite, alt: 'Heritage Haveli Suite', caption: 'Royal Courtyard Suite' },
      { src: hotelVillaSolis, alt: 'Shaded colonnade dining', caption: 'Colonnade Breakfast Pavilion' },
    ],
    highlights: ['Free Cancellation', '18th-Century Courtyard'],
    topAmenities: [
      { icon: 'wifi', label: 'Free Wi-Fi' },
      { icon: 'pool', label: 'Courtyard Pool' },
      { icon: 'spa', label: 'Royal Hammam Spa' },
      { icon: 'restaurant', label: 'Rajasthani Dining' },
    ],
    locationSummary: '1.2 km from Amer Fort, 15 min from Hawa Mahal and Pink City bazaars.',
    coordinates: { x: 45, y: 40 },
    review: {
      quote: 'Sandstone arches glowing at sunrise and peaceful reflection pools away from city bustle.',
      author: 'Kabir N.',
      dateLabel: 'Verified Stay (June)',
      rating: 4.9,
    },
    rooms: [
      {
        id: 'haveli-suite',
        name: 'Haveli Courtyard Suite',
        sizeText: '560 sq ft · Jharokha Balcony',
        bedText: '1 King Canopy Bed',
        image: destJaipurPalace,
        imageAlt: 'Haveli Courtyard Suite',
        highlighted: true,
        plans: [
          {
            id: 'haveli-breakfast',
            name: 'Royal Breakfast Included',
            subtitle: 'Courtyard breakfast + Free Cancellation',
            badge: 'POPULAR',
            badgeTone: 'popular',
            originalPricePerNight: 205,
            pricePerNight: 164,
            taxesPerNight: 26,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'misty-ridge-tea-sanctuary',
    name: 'Misty Ridge Tea Sanctuary',
    cityKey: 'Munnar',
    cityLabel: 'Munnar, Kerala',
    area: 'Chinnakanal',
    address: 'Tea Estate Ridge Road, Munnar, Kerala',
    distanceText: 'Chinnakanal · 0.5 km from Tea Gardens',
    starCategory: 4,
    propertyType: 'Resort',
    rating: 4.6,
    ratingLabel: 'Excellent',
    reviewCount: 418,
    originalPrice: 158,
    pricePerNight: 128,
    taxesPerNight: 20,
    amenities: ['Free Wi-Fi', 'Free Breakfast', 'Spa', 'Free Cancellation'],
    cancellationPolicy: 'Free Cancellation till 13 Aug',
    freeCancellation: true,
    heroImage: hotelVillaSolis,
    galleryImages: [
      { src: hotelVillaSolis, alt: 'Misty Ridge garden veranda', caption: 'Tea Estate Garden Veranda' },
      { src: hotelOceanSuite, alt: 'Valley view suite', caption: 'Misty Valley Suite' },
    ],
    highlights: ['Free Cancellation', 'Private Estate Trails'],
    topAmenities: [
      { icon: 'wifi', label: 'Free Wi-Fi' },
      { icon: 'coffee', label: 'Estate Tea Tasting' },
      { icon: 'spa', label: 'Ayurvedic Spa' },
      { icon: 'restaurant', label: 'Hillside Kitchen' },
    ],
    locationSummary: 'Set amidst organic tea slopes in Chinnakanal, 25 min from Munnar Town.',
    coordinates: { x: 42, y: 55 },
    review: {
      quote: 'Waking up to rolling fog over emerald tea terraces with fresh cardamom chai on the veranda.',
      author: 'Ananya R.',
      dateLabel: 'Verified Stay (July)',
      rating: 4.7,
    },
    rooms: [
      {
        id: 'estate-cottage',
        name: 'Tea Estate Cottage',
        sizeText: '460 sq ft · Valley Deck',
        bedText: '1 King Bed',
        image: hotelOceanSuite,
        imageAlt: 'Tea Estate Cottage',
        plans: [
          {
            id: 'munnar-breakfast',
            name: 'Breakfast & Guided Tea Walk',
            subtitle: 'Free Cancellation till 13 Aug',
            originalPricePerNight: 158,
            pricePerNight: 128,
            taxesPerNight: 20,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'ubud-canopy-sanctuary',
    name: 'Ubud Canopy & Infinity Villas',
    cityKey: 'Bali',
    cityLabel: 'Ubud, Bali',
    area: 'Sayan Ridge',
    address: 'Jalan Raya Sayan, Ubud, Bali',
    distanceText: 'Sayan · 1.4 km from Ubud Palace',
    starCategory: 5,
    propertyType: 'Villa',
    rating: 4.9,
    ratingLabel: 'Exceptional',
    reviewCount: 890,
    originalPrice: 245,
    pricePerNight: 192,
    taxesPerNight: 31,
    badge: 'SAVE 20%',
    badgeTone: 'deal',
    amenities: ['Free Wi-Fi', 'Swimming Pool', 'Free Breakfast', 'Spa', 'Free Cancellation'],
    cancellationPolicy: 'Free Cancellation till 13 Aug',
    freeCancellation: true,
    heroImage: heroResortBanner,
    galleryImages: [
      { src: heroResortBanner, alt: 'Infinity pool overlooking tropical horizon', caption: 'Canopy Horizon Infinity Pool' },
      { src: hotelVillaSolis, alt: 'Tropical plunge courtyard', caption: 'Private Rainforest Plunge Villa' },
      { src: hotelOceanSuite, alt: 'Teak suite interior', caption: 'Sayan Ridge Suite' },
    ],
    highlights: ['Free Cancellation', 'Floating Breakfast Available'],
    topAmenities: [
      { icon: 'wifi', label: 'High-speed Wi-Fi' },
      { icon: 'pool', label: 'Infinity Pool' },
      { icon: 'spa', label: 'Balinese Spa' },
      { icon: 'restaurant', label: 'Organic Dining' },
    ],
    locationSummary: 'Perched above Sayan Ridge in Ubud, 8 min from Sacred Monkey Forest Sanctuary.',
    coordinates: { x: 58, y: 48 },
    review: {
      quote: 'Serene jungle and ocean-horizon atmosphere with attentive Balinese hospitality.',
      author: 'Claire W.',
      dateLabel: 'Verified Stay (August)',
      rating: 4.9,
    },
    rooms: [
      {
        id: 'canopy-villa',
        name: 'Canopy Pool Villa',
        sizeText: '720 sq ft · Private Infinity Edge',
        bedText: '1 King Bed',
        image: heroResortBanner,
        imageAlt: 'Canopy Pool Villa',
        highlighted: true,
        plans: [
          {
            id: 'bali-breakfast',
            name: 'Daily Floating Breakfast Included',
            subtitle: 'Free Cancellation till 13 Aug',
            badge: 'SAVE 20%',
            badgeTone: 'deal',
            originalPricePerNight: 245,
            pricePerNight: 192,
            taxesPerNight: 31,
            freeCancellationText: 'Free Cancellation till 13 Aug',
            isPrimaryCta: true,
          },
        ],
      },
    ],
  },
];

export const INITIAL_TRIPS: TripRecord[] = [
  {
    id: 'trip-1',
    bookingId: 'VS-849201',
    hotelSlug: 'azure-bay-resort-spa',
    hotelName: 'The Azure Bay Resort & Spa',
    hotelImage: hotelAzureBay,
    locationLabel: 'Candolim, Goa',
    roomSummary: 'Ocean View Suite · Breakfast Included',
    checkInISO: '2026-08-14',
    checkOutISO: '2026-08-17',
    nights: 3,
    adults: 2,
    childrenCount: 0,
    roomsCount: 1,
    guestTitle: 'Mr.',
    guestName: 'Aarav Sharma',
    guestEmail: 'aarav.sharma@voyagemail.com',
    guestPhone: '+91 98201 44510',
    specialRequests: ['High Floor Room'],
    promoCode: 'STAY20',
    discountUSD: 180,
    taxesUSD: 114,
    totalPaidUSD: 834,
    status: 'upcoming',
    freeCancellationDeadline: '13 Aug 2026',
  },
  {
    id: 'trip-2',
    bookingId: 'VS-731044',
    hotelSlug: 'grand-marina-waterfront',
    hotelName: 'Grand Marina Waterfront',
    hotelImage: hotelGrandMarina,
    locationLabel: 'Dubai Marina, Dubai',
    roomSummary: 'Marina View Deluxe · Breakfast Included',
    checkInISO: '2026-05-04',
    checkOutISO: '2026-05-07',
    nights: 3,
    adults: 2,
    childrenCount: 0,
    roomsCount: 1,
    guestTitle: 'Mr.',
    guestName: 'Aarav Sharma',
    guestEmail: 'aarav.sharma@voyagemail.com',
    guestPhone: '+91 98201 44510',
    specialRequests: [],
    discountUSD: 165,
    taxesUSD: 132,
    totalPaidUSD: 855,
    status: 'completed',
    freeCancellationDeadline: '03 May 2026',
  },
  {
    id: 'trip-3',
    bookingId: 'VS-682910',
    hotelSlug: 'amer-heritage-courtyard',
    hotelName: 'Amer Heritage Courtyard',
    hotelImage: destJaipurPalace,
    locationLabel: 'Jaipur, Rajasthan',
    roomSummary: 'Haveli Courtyard Suite · Royal Breakfast Included',
    checkInISO: '2026-03-12',
    checkOutISO: '2026-03-14',
    nights: 2,
    adults: 2,
    childrenCount: 0,
    roomsCount: 1,
    guestTitle: 'Mr.',
    guestName: 'Aarav Sharma',
    guestEmail: 'aarav.sharma@voyagemail.com',
    guestPhone: '+91 98201 44510',
    specialRequests: [],
    discountUSD: 0,
    taxesUSD: 26,
    totalPaidUSD: 164,
    status: 'cancelled',
    freeCancellationDeadline: '11 Mar 2026',
    refundAmountUSD: 164,
  },
];

export function calculateNights(checkInISO: string, checkOutISO: string): number {
  const start = new Date(`${checkInISO}T00:00:00`);
  const end = new Date(`${checkOutISO}T00:00:00`);
  const diffMs = end.getTime() - start.getTime();
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Number.isFinite(days) && days >= 1 ? days : 1;
}

export function formatShortDate(iso: string, withWeekday = false, withYear = false): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  const opts: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'short',
    ...(withWeekday ? { weekday: 'short' } : {}),
    ...(withYear ? { year: 'numeric' } : {}),
  };
  return d.toLocaleDateString('en-GB', opts);
}

export function getHotelBySlug(slug: string): Hotel {
  return HOTELS.find((h) => h.slug === slug) ?? HOTELS[0];
}

export function matchCityKey(cityInput: string): Hotel['cityKey'] {
  const lower = cityInput.toLowerCase();
  if (lower.includes('jaipur')) return 'Jaipur';
  if (lower.includes('munnar')) return 'Munnar';
  if (lower.includes('dubai')) return 'Dubai';
  if (lower.includes('bali') || lower.includes('ubud')) return 'Bali';
  return 'Goa';
}
