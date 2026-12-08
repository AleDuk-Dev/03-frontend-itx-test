import { useState } from 'react';
import { NavigationType, useLocation, useNavigationType, useSearchParams } from 'react-router';

/**
 * Search text mirrored to `?q=`.
 *
 * The input is driven by local state because the router applies URL changes
 * asynchronously: an input controlled by the URL drops keystrokes and moves the
 * caret. The URL only overrides the text on navigations that are not our own
 * `replace` writes, such as back/forward or a link to the list.
 */
export function useSearchQuery(): [string, (value: string) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const urlQuery = searchParams.get('q') ?? '';
  const [draft, setDraft] = useState({ value: urlQuery, key });

  if (draft.key !== key) {
    setDraft({ value: navigationType === NavigationType.Replace ? draft.value : urlQuery, key });
  }

  const setQuery = (value: string) => {
    setDraft((current) => ({ ...current, value }));
    setSearchParams(value ? { q: value } : {}, { replace: true, preventScrollReset: true });
  };

  return [draft.value, setQuery];
}
