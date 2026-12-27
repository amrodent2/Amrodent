import {useState, type ImgHTMLAttributes} from 'react';
import {optimizedImages} from '../config/optimizedImages';

export function ResponsiveImage({src, sizes, width, height, decoding, onError, ...rest}:ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const image = src && failedSrc !== src ? optimizedImages[src.split('?')[0]] : undefined;
  if (!image || !image.variants.length) {
    return <img {...rest} src={src} sizes={sizes} width={width} height={height} decoding={decoding || 'async'} onError={onError} />;
  }
  const defaultVariant = image.variants.find(v=>v.width>=640)||image.variants[image.variants.length-1];
  const responsiveSizes = sizes || '(max-width: 767px) 100vw, (max-width: 1280px) 50vw, 1280px';
  return <picture>
    {image.avifVariants && image.avifVariants.length > 0 && (
      <source
        type="image/avif"
        srcSet={image.avifVariants.map(v=>v.url+' '+v.width+'w').join(', ')}
        sizes={responsiveSizes}
      />
    )}
    <source
      type="image/webp"
      srcSet={image.variants.map(v=>v.url+' '+v.width+'w').join(', ')}
      sizes={responsiveSizes}
    />
    <img
      {...rest}
      src={defaultVariant.url}
      width={width || image.width}
      height={height || image.height}
      decoding={decoding==='sync'?'async':decoding||'async'}
      onError={()=>setFailedSrc(src)}
    />
  </picture>;
}
