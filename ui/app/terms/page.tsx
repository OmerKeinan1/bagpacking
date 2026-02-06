import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service - Pack Pals',
  description: 'Terms of Service for Pack Pals - Smart Packing Lists',
};

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-8 transition-colors"
        >
          &larr; Back to Pack Pals
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms of Service</h1>
        <p className="text-sm text-gray-500 mb-10">Last updated: February 6, 2026</p>

        <div className="prose prose-gray max-w-none space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Acceptance of Terms</h2>
            <p>
              By accessing or using Pack Pals (&quot;the App&quot;), you agree to be bound by these Terms of
              Service. If you do not agree to these terms, please do not use the App.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Description of Service</h2>
            <p>
              Pack Pals is a smart packing list application that generates personalized packing
              recommendations based on your travel destination, dates, activities, and preferences. The
              App provides suggestions only and does not guarantee completeness or accuracy of packing
              lists.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Use of the App</h2>
            <p>You agree to use the App only for its intended purpose and in compliance with all applicable laws. You agree not to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Use the App for any unlawful purpose.</li>
              <li>Attempt to gain unauthorized access to our systems or servers.</li>
              <li>Interfere with or disrupt the App&apos;s functionality.</li>
              <li>Reverse engineer, decompile, or disassemble any part of the App.</li>
              <li>Use automated systems or bots to access the App excessively.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Intellectual Property</h2>
            <p>
              All content, features, and functionality of Pack Pals — including but not limited to text,
              graphics, logos, icons, and software — are the exclusive property of Pack Pals and are
              protected by copyright, trademark, and other intellectual property laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Disclaimer of Warranties</h2>
            <p>
              The App is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, either
              express or implied. We do not warrant that the App will be uninterrupted, error-free, or
              free of harmful components. Packing list suggestions are recommendations only — you are
              responsible for ensuring you have everything you need for your trip.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Limitation of Liability</h2>
            <p>
              To the fullest extent permitted by law, Pack Pals shall not be liable for any indirect,
              incidental, special, consequential, or punitive damages, including but not limited to loss
              of profits, data, or goodwill, arising out of or related to your use of the App. Our
              total liability for any claim shall not exceed the amount you paid to use the App (if
              any).
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">7. User Content</h2>
            <p>
              Any data you provide (such as trip details or preferences) remains yours. By using the
              App, you grant us a limited license to process this data solely for the purpose of
              generating your packing lists and improving our service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Modifications to the Service</h2>
            <p>
              We reserve the right to modify, suspend, or discontinue the App (or any part of it) at
              any time, with or without notice. We shall not be liable to you or any third party for
              any modification, suspension, or discontinuation of the App.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Changes to These Terms</h2>
            <p>
              We may revise these Terms of Service at any time. Changes will be effective when posted
              on this page. Your continued use of the App after changes are posted constitutes your
              acceptance of the revised terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with applicable laws, without
              regard to conflict of law principles.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Contact Us</h2>
            <p>
              If you have questions about these Terms of Service, please contact us
              at <a href="mailto:omerkeinan8@gmail.com" className="text-blue-600 hover:underline">support@packpals.app</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
