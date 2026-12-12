import type { Metadata } from 'next';
import { ErrorPage } from '@/components/ui/ErrorPage';

export const metadata: Metadata = {
  title: 'Payment required',
};

export default function PaymentRequiredPage() {
  return (
    <ErrorPage
      code="402"
      title="Payment required"
      message="This feature needs an active Rexora plan with the matching workspace permission. Ask the workspace Owner to review billing, or upgrade to continue."
      upgradeHref="/app/summit-agency/settings"
      upgradeLabel="Upgrade Workspace"
    />
  );
}
