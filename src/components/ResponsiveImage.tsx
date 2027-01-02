import {useState, type ImgHTMLAttributes} from 'react';
import {optimizedImages} from '../config/optimizedImages';

export function ResponsiveImage({src, sizes, width, height, decoding, onError, ...rest}:ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const image = src && failedSrc !== src ? optimizedImages[src.split('?')[0]] : undefined;
  if (!image || !image.variants.length) {
    return <img {...rest} src={src} sizes={sizes} width={width} height={height} decoding={decoding || 'async'} onError={onError} />;
  }
  const fixedWidth = sizes?.match(/^(\d+)px$/)?.[1];
  const defaultVariant = image.variants.find(v=>v.width>=Number(fixedWidth || 640))||image.variants[image.variants.length-1];
  // A fixed-size mark or signature needs only the variants up to 4x its CSS width.
  // Retain the first larger candidate for screens between two encoded sizes.
  const srcSet = (variants: {width:number; url:string}[]) => variants
    .filter((_, i) => !fixedWidth || !i || variants[i-1].width < Number(fixedWidth)*4)
    .map(v=>v.url+' '+v.width+'w').join(', ');
  const avifSrcSet=image.avifVariants && srcSet(image.avifVariants);
  const webpSrcSet=srcSet(image.variants);
  const intrinsicSizes=rest.loading === 'lazy' ? 'auto, ' + (sizes || '(max-width: 767px) 100vw, 50vw') : (sizes || '(max-width: 767px) 100vw, 50vw');
  return (
    <picture>
      {avifSrcSet && <source type="image/avif" srcSet={avifSrcSet} sizes={intrinsicSizes} />}
      <img
        {...rest}
        fetchPriority={rest.fetchPriority ?? (rest.loading === 'lazy' ? 'low' : undefined)}
        src={defaultVariant.url}
        srcSet={webpSrcSet}
        sizes={intrinsicSizes}
        width={image.width}
        height={image.height}
        decoding={rest.fetchPriority==='high' ? 'sync' : decoding || 'async'}
        onError={()=>setFailedSrc(src)}
      />
    </picture>
  );
}
