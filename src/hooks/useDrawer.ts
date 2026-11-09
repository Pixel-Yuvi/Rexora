import { useSearchParams } from 'react-router-dom';

export function useDrawer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const drawerId = searchParams.get('drawer');
  const isOpen = Boolean(drawerId);

  const openDrawer = (id: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('drawer', id);
      return next;
    });
  };

  const closeDrawer = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('drawer');
      return next;
    });
  };

  return {
    isOpen,
    drawerId,
    openDrawer,
    closeDrawer,
  };
}
