import { PlaceholderPage } from '../../components/PlaceholderPage';

export default function StoreDetailPage({ params }: { params: { slug: string } }) {
  return <PlaceholderPage title={params.slug.replace(/-/g, ' ')} />;
}
