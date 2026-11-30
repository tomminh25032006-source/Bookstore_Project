import { useEffect } from 'react';
import { STORE_NAME } from '@/constants/labels';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${STORE_NAME}` : STORE_NAME;
  }, [title]);
}
