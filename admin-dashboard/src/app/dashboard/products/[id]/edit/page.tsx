import { PlaceholderPage } from '../../../components/PlaceholderPage';

export default function EditProductPage({ params }: { params: { id: string } }) {
  return <PlaceholderPage title={`Edit Product ${params.id}`} />;
}
