'use client';

import * as React from 'react';

interface ClientTimeProps {
  iso: string;
  locale?: string;
}

export function ClientTime({ iso, locale = 'en-IN' }: ClientTimeProps) {
  const [label, setLabel] = React.useState<string>(() => iso);

  React.useEffect(() => {
    try {
      setLabel(new Date(iso).toLocaleString(locale));
    } catch {
      setLabel(iso);
    }
  }, [iso, locale]);

  return <time dateTime={iso}>{label}</time>;
}

export default ClientTime;
