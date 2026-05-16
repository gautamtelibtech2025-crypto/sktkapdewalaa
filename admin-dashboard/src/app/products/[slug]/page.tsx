import { PlaceholderPage } from '../../dashboard/components/PlaceholderPage';

export default function PublicProductPreviewPage({ params }: { params: { slug: string } }) {
  return <PlaceholderPage title={params.slug.replace(/-/g, ' ')} description="Product preview route." />;
}
