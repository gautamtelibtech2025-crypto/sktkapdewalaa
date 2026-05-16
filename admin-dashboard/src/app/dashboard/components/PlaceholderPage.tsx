interface PlaceholderPageProps {
  title: string;
  description?: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="p-6">
      <div className="bg-white border border-gray-100 p-6">
        <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-400">
          Admin
        </span>
        <h1 className="text-2xl font-semibold text-gray-900 mt-2">{title}</h1>
        <p className="text-sm text-gray-500 mt-2">
          {description || 'This admin section is available and ready for implementation.'}
        </p>
      </div>
    </div>
  );
}
