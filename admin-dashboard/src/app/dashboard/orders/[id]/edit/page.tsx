import { PlaceholderPage } from '../../../components/PlaceholderPage';

export default function EditOrderPage({ params }: { params: { id: string } }) {
  return <PlaceholderPage title={`Edit Order ${params.id}`} />;
}
