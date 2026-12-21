import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service — Rexora',
  description:
    'Plain-language terms for using the Rexora sandbox and self-hosted workspace, including social platform rules and honest limits.',
};

const SECTIONS = [
  {
    title: 'Acceptance',
    body: [
      'By using the Rexora demo or a deployment of this codebase you agree to these terms. If you use Rexora on behalf of an organisation, you confirm you may accept these terms for that organisation.',
      'These terms are a baseline for a self-hostable open codebase and are not legal advice. Operators who offer Rexora to the public should have counsel adapt them.',
    ],
  },
  {
    title: 'The sandbox',
    body: [
      'The live demo is an isolated workspace populated with sample data. It is provided for evaluation, has no availability guarantee, and may reset when you close it. Nothing entered in the sandbox is published to a social network, and no live account is created.',
      'Sample metrics, posts and team names are illustrative and must not be treated as real customer data or performance claims.',
    ],
  },
  {
    title: 'Self-hosted deployments',
    body: [
      'If you deploy the stack, you own the infrastructure, Supabase project, OAuth applications, credentials and data. You are responsible for lawful processing of personal data, access control, backups and any notices required in your jurisdiction.',
      'You must keep API keys, database passwords and OAuth client secrets out of public repositories and protect them appropriately.',
    ],
  },
  {
    title: 'Social platform terms',
    body: [
      'Publishing through YouTube, Instagram, Facebook, TikTok, X, LinkedIn or Twitch is subject to each platform’s own terms, developer policies and review requirements. You must only connect accounts you are authorised to manage and only post content you have the right to publish.',
      'Rexora does not scrape platforms, does not collect social passwords and does not bypass rate limits, review gates or permission scopes. Where a connector cannot perform an action, it reports an error rather than simulating success.',
    ],
  },
  {
    title: 'Acceptable use',
    body: [
      'Do not use Rexora to publish unlawful, deceptive or infringing content, to access accounts you do not control, to probe other tenants’ data, or to interfere with the hosting of the demo or public services.',
      'You may not resell the hosted demo as a live service or represent the sandbox’s sample data as production statistics.',
    ],
  },
  {
    title: 'Your content',
    body: [
      'You keep all rights to media, text and other content you create or upload. In the sandbox, content remains in your browser session. In a self-hosted deployment, content is stored in the database and storage buckets you configure, and the operator decides retention.',
      'Creative Studio processes chosen video files locally in your browser. Availability depends on your browser supporting the required codecs; unsupported environments show an explicit error.',
    ],
  },
  {
    title: 'Availability and warranty',
    body: [
      'The codebase and demo are provided “as is” and “as available”, without warranties of merchantability, fitness for a particular purpose or non-infringement. AI models, speech recognition, codecs and social APIs may change or be unavailable.',
      'Nothing in these terms excludes liability that cannot be excluded by law in your jurisdiction.',
    ],
  },
  {
    title: 'Changes and contact',
    body: [
      'The codebase may change over time, and these terms will be updated alongside it. Continuing to use a deployment after an update means you accept the revised terms.',
      'For questions about a managed deployment, contact its operator. For questions about the open repository, use the repository’s issue tracker.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
          Legal
        </p>
        <h1 className="mt-4 font-heading text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.035em] text-[#F2F5F7] sm:text-6xl">
          Terms of service
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#A7B0BD] sm:text-lg">
          The practical rules for the sandbox and self-hosted deployments — including what each
          social platform still requires from you.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav aria-label="On this page" className="sticky top-24 space-y-2 text-sm">
            {SECTIONS.map((s, i) => (
              <a
                key={s.title}
                href={`#term-${i + 1}`}
                className="block rounded-lg px-3 py-2 text-[#A7B0BD] transition-colors hover:bg-white/[0.04] hover:text-white"
              >
                {i + 1}. {s.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="space-y-4 lg:col-span-9">
          {SECTIONS.map((s, i) => (
            <section
              key={s.title}
              id={`term-${i + 1}`}
              className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#0C0F14] p-6 sm:p-7"
            >
              <h2 className="font-heading text-xl font-semibold tracking-[-0.01em] text-[#F2F5F7]">
                {s.title}
              </h2>
              {s.body.map((p) => (
                <p key={p} className="mt-3 text-sm leading-relaxed text-[#98A2B3]">
                  {p}
                </p>
              ))}
            </section>
          ))}

          <div className="rounded-2xl border border-white/[0.08] bg-[#0C0F14] p-6 text-sm text-[#98A2B3] sm:p-7">
            See also the{' '}
            <Link href="/privacy" className="text-emerald-300 underline-offset-2 hover:underline">
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link href="/security" className="text-emerald-300 underline-offset-2 hover:underline">
              Security model
            </Link>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
