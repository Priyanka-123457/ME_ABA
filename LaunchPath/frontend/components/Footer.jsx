export default function Footer(){
  return (
    <footer className="border-t border-gray-200 bg-white mt-12">
      <div className="lp-container py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm text-gray-600">© {new Date().getFullYear()} LaunchPath</div>
        <nav className="flex items-center gap-4 text-sm">
          <a href="/" className="text-gray-600 hover:text-gray-900">Home</a>
          <a href="/terms" className="text-gray-600 hover:text-gray-900">Terms</a>
          <a href="/privacy" className="text-gray-600 hover:text-gray-900">Privacy</a>
          <a href="/contact" className="text-gray-600 hover:text-gray-900">Contact</a>
        </nav>
      </div>
    </footer>
  );
}


