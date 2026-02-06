import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-gray-200 bg-white/80 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between text-sm text-gray-500">
        <p>&copy; {currentYear} Pack Pals. All rights reserved.</p>
        <nav className="flex items-center gap-6">
          <Link href="/privacy" className="hover:text-gray-700 transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-gray-700 transition-colors">
            Terms of Service
          </Link>
          <a href="mailto:omerkeinan8@gmail.com" className="hover:text-gray-700 transition-colors">
            Contact Me
          </a>
          <a href="https://linkedin.com/in/omer-k-37a08293" target="_blank" rel="noopener noreferrer" className="hover:text-gray-700 transition-colors">
            LinkedIn
          </a>
        </nav>
      </div>
    </footer>
  );
}
