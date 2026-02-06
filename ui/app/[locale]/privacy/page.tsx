import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - Pack Pals',
  description: 'Privacy Policy for Pack Pals - Smart Packing Lists',
};

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-8 transition-colors"
        >
          &larr; Back to Pack Pals
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-10">Last updated: February 6, 2026</p>

        <div className="prose prose-gray max-w-none space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Introduction</h2>
            <p>
              Welcome to Pack Pals (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). We respect your privacy
              and are committed to protecting your personal data. This Privacy Policy explains how we
              collect, use, and safeguard your information when you use our application.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Information We Collect</h2>
            <p>We may collect the following types of information:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>
                <strong>Trip details:</strong> Destination, travel dates, and activity preferences you
                provide to generate packing lists.
              </li>
              <li>
                <strong>Traveler profile:</strong> Gender, age group, and travel style preferences used
                to personalize recommendations.
              </li>
              <li>
                <strong>Usage data:</strong> Information about how you interact with the app, including
                pages visited and features used.
              </li>
              <li>
                <strong>Device information:</strong> Browser type, operating system, and device
                identifiers collected automatically.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Generate personalized packing lists based on your trip details and preferences.</li>
              <li>Provide weather-aware recommendations for your destination.</li>
              <li>Improve and optimize our app&apos;s functionality and user experience.</li>
              <li>Analyze usage trends to develop new features.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Data Storage &amp; Security</h2>
            <p>
              Your trip data is processed on our servers to generate packing lists. We implement
              appropriate technical and organizational security measures to protect your personal
              information against unauthorized access, alteration, disclosure, or destruction.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Data Sharing</h2>
            <p>
              We do not sell, trade, or rent your personal information to third parties. We may share
              anonymized, aggregated data for analytics purposes. We may also disclose your information
              if required by law or to protect our rights.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Cookies &amp; Local Storage</h2>
            <p>
              Pack Pals may use cookies and local storage to save your preferences and improve your
              experience. You can control cookie settings through your browser. Disabling cookies may
              limit some functionality.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Third-Party Services</h2>
            <p>
              Our app may use third-party services (such as weather data providers) to enhance
              functionality. These services have their own privacy policies, and we encourage you to
              review them.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Your Rights</h2>
            <p>Depending on your location, you may have the right to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Access the personal data we hold about you.</li>
              <li>Request correction or deletion of your data.</li>
              <li>Object to or restrict certain processing of your data.</li>
              <li>Request a portable copy of your data.</li>
              <li>Withdraw consent at any time where processing is based on consent.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Children&apos;s Privacy</h2>
            <p>
              Pack Pals is not intended for children under 13. We do not knowingly collect personal
              information from children under 13. If you believe we have collected such information,
              please contact us so we can promptly delete it.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any material
              changes by posting the updated policy on this page with a revised &quot;Last updated&quot; date.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy or your personal data, please contact us
              at <a href="mailto:omerkeinan8@gmail.com" className="text-blue-600 hover:underline">support@packpals.app</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
