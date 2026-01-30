export default function Card({
  title,
  subtitle,
  children,
  className = "",
  hoverable = true,
}) {
  return (
    <div
      className={`card-elevated p-6 ${
        hoverable ? "hover:scale-105" : ""
      } ${className}`}
    >
      {title && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}


