import type { ImgHTMLAttributes } from 'react';
import * as m from 'motion/react-m';
import type { MotionStyle } from 'motion/react';
import { avifSet, mediaUrl } from '@/lib/media';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'style' | 'src' | 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration'> & {
  /** Image slot from src/lib/media.ts. */
  slot: string;
  alt: string;
  /** How wide the picture is shown, so the browser fetches no more than it needs. */
  sizes: string;
  /** Only for pictures that move with the scroll. */
  style?: MotionStyle;
};

/** A picture in the smallest size and lightest format (AVIF) the device can use; older browsers get the WebP. */
export default function Photo({ slot, sizes, style, ...img }: Props) {
  const attrs = { src: mediaUrl(slot), decoding: 'async', sizes: img.srcSet ? sizes : undefined, ...img } as const;
  // `contents` and `hidden` keep both out of the layout: only the picture itself takes a place in a grid or row
  return (
    <picture className="contents">
      <source className="hidden" type="image/avif" srcSet={avifSet(slot)} sizes={sizes} />
      {style ? <m.img {...attrs} style={style} /> : <img {...attrs} />}
    </picture>
  );
}
