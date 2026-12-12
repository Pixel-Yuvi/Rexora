import type { Metadata } from 'next';
import { ErrorPage } from '@/components/ui/ErrorPage';

export const metadata: Metadata = {
  title: 'Payment required',
};

export default async function WorkspacePaymentRequiredPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const slug = workspaceSlug || 'summit-agency';

  return (
    <ErrorPage
      code="402"
      title="Payment required"
      message="This workspace feature needs an active plan with the matching permission. Ask the workspace Owner to review billing, or upgrade to continue."
      workspaceHref={`/app/${slug}/overview`}
      upgradeHref={`/app/${slug}/settings`}
      upgradeLabel="Upgrade Workspace"
    />
  );
}
