import { PlaceholderPage } from '../../components/PlaceholderPage';

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  return <PlaceholderPage title={`Order ${params.id}`} />;
}
