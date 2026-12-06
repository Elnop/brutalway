import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { Size } from '#src/features/app/AppTypes.ts';

const NO_SIZE: Size = { w: 0, h: 0 };

export function useElementSize(ref: RefObject<HTMLElement | null>): Size {
  const [size, setSize] = useState<Size>(NO_SIZE);
  useEffect(() => {
    const element = ref.current;
    if (element === null) {
      return undefined;
    }
    const observer = new ResizeObserver(() => {
      const next = { w: element.offsetWidth, h: element.offsetHeight };
      setSize((current) => (current.w === next.w && current.h === next.h ? current : next));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
