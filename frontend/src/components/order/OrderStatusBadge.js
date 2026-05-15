const statusConfig = {
  pending:    { label: 'Pending',    color: 'bg-yellow-100 text-yellow-700' },
  confirmed:  { label: 'Confirmed',  color: 'bg-blue-100 text-blue-700' },
  preparing:  { label: 'Preparing',  color: 'bg-orange-100 text-orange-700' },
  ready:      { label: 'Ready',      color: 'bg-green-100 text-green-700' },
  delivered:  { label: 'Delivered',  color: 'bg-emerald-100 text-emerald-700' },
  cancelled:  { label: 'Cancelled',  color: 'bg-red-100 text-red-700' },
};

export default function OrderStatusBadge({ status }) {
  const cfg = statusConfig[status] || statusConfig.pending;
  return (
    <span className={`badge ${cfg.color} font-semibold`}>
      {cfg.label}
    </span>
  );
}
