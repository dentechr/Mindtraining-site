import { useEffect } from 'react';

const TAWK_PROPERTY_ID = 'JOUW_PROPERTY_ID';
const TAWK_WIDGET_ID   = 'JOUW_WIDGET_ID';

export default function TawkChat() {
  useEffect(() => {
    if (TAWK_PROPERTY_ID === 'JOUW_PROPERTY_ID') return;
    if (document.getElementById('tawk-script')) return;
    const s = document.createElement('script');
    s.id = 'tawk-script';
    s.async = true;
    s.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
    s.charset = 'UTF-8';
    s.setAttribute('crossorigin', '*');
    document.body.appendChild(s);
    return () => { document.getElementById('tawk-script')?.remove(); };
  }, []);
  return null;
}
