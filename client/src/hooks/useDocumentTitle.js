import { useEffect } from 'react';

const BASE_TITLE = 'Koraput District Wushu Association';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${BASE_TITLE}` : BASE_TITLE;
  }, [title]);
}
