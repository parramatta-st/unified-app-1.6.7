
import { ReactNode } from 'react';

export default function StickyBar({children}:{children:ReactNode}){
  return <div className="sticky-bar">{children}</div>;
}
