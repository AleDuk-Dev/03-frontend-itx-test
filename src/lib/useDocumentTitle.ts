import { useEffect } from 'react';

const APP_NAME = 'Phone Shop';

export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    document.title = title ? `${title} | ${APP_NAME}` : APP_NAME;
  }, [title]);
}
