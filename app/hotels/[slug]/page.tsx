import { HotelDetailsClient } from '@/components/HotelDetailsClient';
import { getHotelBySlug } from '@/lib/voyage-data';

export default async function HotelDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hotel = getHotelBySlug(slug);
  return <HotelDetailsClient hotel={hotel} />;
}
