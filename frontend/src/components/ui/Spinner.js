export default function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`${sizes[size]} border-3 border-orange-200 border-t-orange-500 rounded-full animate-spin ${className}`}
      style={{ borderWidth: '3px' }}
    />
  );
}

export function PageLoader() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <Spinner size="lg" />
      <p className="text-stone-400 text-sm">Loading...</p>
    </div>
  );
}
