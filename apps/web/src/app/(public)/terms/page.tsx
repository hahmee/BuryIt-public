import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service | BuryIt',
  description: 'Terms of Service for BuryIt'
};

export default function TermsPage() {
  return (
    <div className='min-h-screen bg-[#0a0a0a] px-4 py-16'>
      <div className='mx-auto max-w-3xl'>
        <Link
          href='/'
          className='mb-8 inline-block text-sm text-zinc-500 hover:text-white'
        >
          &larr; Back to BuryIt
        </Link>

        <h1 className='mb-2 text-3xl font-bold text-white'>Terms of Service</h1>
        <p className='mb-8 text-sm text-zinc-500'>Last updated: January 2026</p>

        <div className='prose prose-invert prose-zinc max-w-none'>
          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              1. Acceptance of Terms
            </h2>
            <p className='text-zinc-400'>
              By accessing or using BuryIt ("the Service"), you agree to be
              bound by these Terms of Service. If you do not agree to these
              terms, please do not use the Service.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              2. Description of Service
            </h2>
            <p className='text-zinc-400'>
              BuryIt is an anonymous social platform where users can share
              personal stories, failures, regrets, and secrets in a supportive
              community environment. Users can "bury" their stories at locations
              on a map and interact with others' content.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              3. User Conduct
            </h2>
            <p className='mb-4 text-zinc-400'>You agree NOT to:</p>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>
                Post content that targets, harasses, or bullies specific
                individuals
              </li>
              <li>
                Share personally identifiable information about others without
                consent
              </li>
              <li>
                Post false, defamatory, or misleading information about real
                people or places
              </li>
              <li>Use location features to harass or stalk individuals</li>
              <li>
                Post content promoting violence, self-harm, or illegal
                activities
              </li>
              <li>Impersonate others or misrepresent your identity</li>
              <li>Spam, advertise, or promote commercial content</li>
              <li>
                Attempt to circumvent any security features of the Service
              </li>
            </ul>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              4. Location-Based Content
            </h2>
            <p className='mb-4 text-zinc-400'>
              BuryIt allows users to associate content with geographic
              locations. By using this feature:
            </p>
            <ul className='list-disc space-y-2 pl-6 text-zinc-400'>
              <li>
                You understand that locations are approximate and for
                entertainment purposes only
              </li>
              <li>
                You agree not to post false claims about specific businesses,
                addresses, or locations
              </li>
              <li>
                You agree not to use location features to target or harass
                individuals at their home, workplace, or frequented locations
              </li>
              <li>
                We reserve the right to remove any location-tagged content that
                violates these terms
              </li>
            </ul>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              5. Content Ownership
            </h2>
            <p className='text-zinc-400'>
              You retain ownership of content you post. By posting content, you
              grant BuryIt a non-exclusive, worldwide, royalty-free license to
              use, display, and distribute your content within the Service. You
              may delete your content at any time.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              6. Account Termination
            </h2>
            <p className='text-zinc-400'>
              We reserve the right to suspend or terminate accounts that violate
              these terms, without prior notice. You may delete your account at
              any time through settings.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              7. Content Moderation
            </h2>
            <p className='mb-4 text-zinc-400'>
              We reserve the right to remove any content at our sole discretion,
              even if it does not explicitly violate these terms. This includes
              content that we determine is not aligned with the purpose or
              spirit of the Service. We are not obligated to provide notice or
              explanation for content removal decisions.
            </p>
            <p className='text-zinc-400'>
              Users can report content that violates these terms, and we will
              review reports in a timely manner. Repeated violations may result
              in permanent account suspension.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              8. Age Requirement
            </h2>
            <p className='text-zinc-400'>
              You must be at least 13 years old to use the Service. By using
              BuryIt, you represent that you are at least 13 years of age. If
              you are under 18, you represent that you have obtained parental or
              guardian consent to use the Service.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              9. Indemnification
            </h2>
            <p className='text-zinc-400'>
              You agree to indemnify and hold harmless BuryIt, its operators,
              and affiliates from any claims, damages, losses, or expenses
              (including legal fees) arising from your use of the Service, your
              content, or your violation of these terms.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              10. Disclaimer
            </h2>
            <p className='text-zinc-400'>
              The Service is provided "as is" without warranties of any kind. We
              are not responsible for user-generated content. BuryIt is for
              entertainment and emotional expression purposes only and should
              not be considered professional advice or therapy.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              11. Limitation of Liability
            </h2>
            <p className='text-zinc-400'>
              To the maximum extent permitted by law, BuryIt shall not be liable
              for any indirect, incidental, special, or consequential damages
              arising from your use of the Service.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              12. Changes to Terms
            </h2>
            <p className='text-zinc-400'>
              We may update these terms from time to time. Continued use of the
              Service after changes constitutes acceptance of the new terms.
            </p>
          </section>

          <section className='mb-8'>
            <h2 className='mb-4 text-xl font-semibold text-white'>
              13. Contact
            </h2>
            <p className='text-zinc-400'>
              For questions about these terms, contact us at{' '}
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
