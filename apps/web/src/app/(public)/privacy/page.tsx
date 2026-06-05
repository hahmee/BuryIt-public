import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy | BuryIt',
  description: 'Privacy Policy for BuryIt'
};

export default function PrivacyPage() {
  return (
    <div className='min-h-screen bg-[#0a0a0a] px-4 py-16'>
      <div className='mx-auto max-w-3xl'>
        <Link
          href='/'
          className='mb-8 inline-block text-sm text-zinc-500 hover:text-white'
        >
          &larr; Back to BuryIt
        </Link>

        <h1 className='mb-2 text-3xl font-bold text-white'>Privacy Policy</h1>
        <p className='mb-8 text-sm text-zinc-500'>Last updated: January 2025</p>

        <div className='prose prose-invert prose-zinc max-w-none'>
          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              1. Information We Collect
            </h2>

            <h3 className='mt-4 mb-2 text-lg font-medium text-zinc-300'>
              Account Information
            </h3>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>
                <strong>Email address</strong> - for authentication and account
                recovery
              </li>
              <li>
                <strong>Anonymous nickname</strong> - randomly generated per
                post
              </li>
              <li>
                <strong>Avatar</strong> - randomly generated per post
              </li>
            </ul>

            <h3 className='mt-4 mb-2 text-lg font-medium text-zinc-300'>
              Content You Create
            </h3>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>Stories and text content you post ("tombstones")</li>
              <li>Images you upload</li>
              <li>Comments and interactions</li>
            </ul>

            <h3 className='mt-4 mb-2 text-lg font-medium text-zinc-300'>
              Location Data
            </h3>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>
                Approximate location you choose when creating content (optional)
              </li>
              <li>We do NOT track your real-time location</li>
              <li>Location is user-selected and for display purposes only</li>
            </ul>

            <h3 className='mt-4 mb-2 text-lg font-medium text-zinc-300'>
              Technical Data
            </h3>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>IP address (for security and fraud prevention)</li>
              <li>Device type and browser information</li>
              <li>Usage analytics (pages visited, features used)</li>
            </ul>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              2. How We Use Your Information
            </h2>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>
                <strong>Authentication</strong> - to log you in and secure your
                account
              </li>
              <li>
                <strong>Service delivery</strong> - to display your content and
                enable features
              </li>
              <li>
                <strong>Safety</strong> - to prevent abuse, fraud, and enforce
                our terms
              </li>
              <li>
                <strong>Improvement</strong> - to understand usage and improve
                the service
              </li>
            </ul>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              3. Information Sharing
            </h2>
            <p className='mb-4 text-zinc-400'>
              We do NOT sell your personal information. We may share data with:
            </p>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>
                <strong>Service providers</strong> - hosting, email delivery
                (Resend), analytics
              </li>
              <li>
                <strong>Legal requirements</strong> - if required by law or to
                protect rights
              </li>
            </ul>
            <p className='mt-4 text-zinc-400'>
              Your content is shared publicly within the app as intended. Your
              email address is never displayed publicly.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              4. Data Security
            </h2>
            <p className='text-zinc-400'>
              We use industry-standard security measures including encryption,
              secure servers, and access controls. However, no system is 100%
              secure. Use strong passwords and protect your account.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              5. Your Rights
            </h2>
            <p className='mb-4 text-zinc-400'>You have the right to:</p>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>
                <strong>Access</strong> - request a copy of your data
              </li>
              <li>
                <strong>Delete</strong> - delete your account and associated
                data
              </li>
              <li>
                <strong>Correct</strong> - update your profile information
              </li>
              <li>
                <strong>Export</strong> - download your content
              </li>
            </ul>
            <p className='mt-4 text-zinc-400'>
              To exercise these rights, contact us at{' '}
              <a
                href='mailto:contact@buryit.space'
                className='text-purple-400 hover:underline'
              >
                contact@buryit.space
              </a>
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              6. Cookies
            </h2>
            <p className='text-zinc-400'>
              We use essential cookies for authentication (login sessions). We
              may use analytics cookies to understand usage. You can disable
              cookies in your browser, but some features may not work properly.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              7. Data Retention
            </h2>
            <p className='text-zinc-400'>
              We retain your data while your account is active. If you delete
              your account, we will delete your personal data within 30 days,
              except where required by law. Some anonymized content may remain
              if it has been interacted with by others.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              8. Children's Privacy
            </h2>
            <p className='text-zinc-400'>
              BuryIt is not intended for users under 13 years old. We do not
              knowingly collect information from children under 13. If you
              believe a child has provided us information, please contact us.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              9. California Privacy Rights (CCPA)
            </h2>
            <p className='text-zinc-400'>
              California residents have additional rights including the right to
              know what data is collected, request deletion, and opt-out of data
              sales (we do not sell data). Contact us to exercise these rights.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              10. European Privacy Rights (GDPR)
            </h2>
            <p className='mb-4 text-zinc-400'>
              If you are in the European Economic Area (EEA), you have
              additional rights:
            </p>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>
                <strong>Legal basis</strong> - We process your data based on
                consent (account creation) and legitimate interests (service
                improvement, security)
              </li>
              <li>
                <strong>Data portability</strong> - Request your data in a
                portable format
              </li>
              <li>
                <strong>Withdraw consent</strong> - You may withdraw consent at
                any time
              </li>
              <li>
                <strong>Lodge complaint</strong> - You may file a complaint with
                your local data protection authority
              </li>
            </ul>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              11. Changes to This Policy
            </h2>
            <p className='text-zinc-400'>
              We may update this policy from time to time. We will notify you of
              significant changes via email or in-app notification.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              12. Contact Us
            </h2>
            <p className='text-zinc-400'>
              For privacy questions or concerns, contact us at{' '}
              <a
                href='mailto:contact@buryit.space'
                className='text-purple-400 hover:underline'
              >
                contact@buryit.space
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
