import { useEffect } from 'react'

export const SITE_NAME = 'Hero Rush Index'

/** Sets the browser tab title for a page. Pass nothing for the home page. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME
  }, [title])
}
