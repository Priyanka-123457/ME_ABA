export default function StatCard({ value, label, icon, className = "" }) {
  return (
    <div className={`card p-6 flex flex-col items-center text-center ${className}`}>
      {icon && (
        <div className="text-3xl mb-3 text-[#0ea5e9]">{icon}</div>
      )}
      <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
}
