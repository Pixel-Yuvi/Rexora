'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function useDrawer() {
  const searchParams = useSearchParams();
  const pathname = usePathname() || '/app/summit-agency/overview';
  const router = useRouter();
  const drawerId = searchParams?.get('drawer') ?? null;
  const isOpen = Boolean(drawerId);

  const openDrawer = (id: string) => {
    const next = new URLSearchParams(searchParams?.toString() ?? '');
    next.set('drawer', id);
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const closeDrawer = () => {
    const next = new URLSearchParams(searchParams?.toString() ?? '');
    next.delete('drawer');
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return {
    isOpen,
    drawerId,
    openDrawer,
    closeDrawer,
  };
}
