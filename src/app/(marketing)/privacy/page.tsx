import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — Rexora',
  description:
    'How Rexora handles workspace data, social OAuth tokens, browser-processed media and cookies.',
};

const SECTIONS = [
  {
    title: 'Who this policy covers',
    body: [
      'Rexora is an open, self-hostable workspace. This page describes the data practices of the codebase as shipped. If you use a copy deployed by an operator, that operator is responsible for its configuration, retention and legal notices.',
      'This policy was last updated on the date recorded in the repository history and is provided as a plain-language baseline, not legal advice.',
    ],
  },
  {
    title: 'What the sandbox stores',
    body: [
      'Opening /demo starts an isolated workspace using sample records. The active demo dataset is kept in your browser (session storage and local storage) and is not sent to a live social network.',
      'No account, email address or payment details are requested to use the sandbox. Entering the demo sets a session flag in your browser so the workspace can load.',
    ],
  },
  {
    title: 'Account and workspace data',
    body: [
      'When you sign in to a self-hosted deployment, it stores the account details needed to authenticate you (such as your email address and a hashed password), workspace membership, posts, media records, approvals, analytics records and activity logs in that deployment’s own Supabase PostgreSQL database.',
      'Row-level security policies scope those records to the workspaces you belong to.',
    ],
  },
  {
    title: 'Social platform connections',
    body: [
      'If you connect a social account using your own developer credentials, the deployment receives OAuth access and refresh tokens from that platform. Tokens are stored encrypted with AES-256-GCM in the deployment’s database and are used only to call the platform’s official API on your behalf (for example to read account metrics or publish a scheduled post).',
      'Rexora does not ask for or store social network passwords, and it does not scrape platforms or use unofficial endpoints.',
    ],
  },
  {
    title: 'Media processed in your browser',
    body: [
      'Creative Studio reads the video files you choose directly in your browser. Clipping, caption rendering and voice processing happen on your device; those source files are not uploaded to a Rexora render server. Media library records you add while signed in may be stored in your deployment’s database.',
      'On-device speech or voice models may be downloaded from the model hosts named in the site’s Content Security Policy the first time a feature is used. Those requests go to the model host, not to a Rexora analytics service.',
    ],
  },
  {
    title: 'Cookies and security headers',
    body: [
      'Signed-in sessions use HttpOnly cookies rather than readable browser storage, with CSRF protection on state-changing requests. The app also uses strict Content Security Policy, frame-ancestors and nosniff headers.',
      'We do not load third-party advertising trackers or session-replay scripts in this codebase.',
    ],
  },
  {
    title: 'Your choices',
    body: [
      'You can clear the sandbox by closing the tab or clearing site storage, which removes the local sample dataset. For a self-hosted deployment, workspace owners can remove members, revoke social connections and delete workspace records according to that operator’s retention policy.',
      'Questions about a deployment should go to the operator of that deployment. Questions about the open codebase can be raised through the repository’s issue tracker.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="max-w-3xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300">
          Legal
        </p>
        <h1 className="mt-4 font-heading text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.035em] text-[#F2F5F7] sm:text-6xl">
          Privacy policy
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#A7B0BD] sm:text-lg">
          A plain-language summary of what Rexora stores, what stays in your browser, and what it
          never asks for.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav aria-label="On this page" className="sticky top-24 space-y-2 text-sm">
            {SECTIONS.map((s, i) => (
              <a
                key={s.title}
                href={`#section-${i + 1}`}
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
              id={`section-${i + 1}`}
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
            <Link href="/terms" className="text-emerald-300 underline-offset-2 hover:underline">
              Terms of Service
            </Link>{' '}
            and the{' '}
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
