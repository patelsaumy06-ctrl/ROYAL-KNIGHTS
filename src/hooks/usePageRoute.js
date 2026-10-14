import { useCallback, useEffect, useState } from 'react';
import { pageFromPath, ROUTES } from '../seo/routes';

export function usePageRoute() {
  const [page, updatePage] = useState(() => pageFromPath(window.location.pathname));
  useEffect(() => {
    const onPopState = () => updatePage(pageFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const setPage = useCallback((next, replace = false) => {
    const path = ROUTES[next]?.path || `/${encodeURIComponent(next)}`;
    if (window.location.pathname !== path) window.history[replace ? 'replaceState' : 'pushState']({}, '', path);
    updatePage(ROUTES[next] ? next : 'notFound');
  }, []);
  return [page, setPage];
}
