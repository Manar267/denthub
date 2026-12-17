'use client';

import dynamic from 'next/dynamic';

const Tooth3D = dynamic(() => import('./Tooth3D'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <span className="h-24 w-24 animate-pulse rounded-full bg-white/60" />
    </div>
  )
});

export default Tooth3D;
