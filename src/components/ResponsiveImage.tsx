import {useState, type ImgHTMLAttributes} from 'react';
import {optimizedImages} from '../config/optimizedImages';

export function ResponsiveImage({src, sizes, width, height, decoding, onError, ...rest}:ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const image = src && failedSrc !== src ? optimizedImages[src.split('?')[0]] : undefined;
  if (!image || !image.variants.length) {
    return <img {...rest} src={src} sizes={sizes} width={width} height={height} decoding={decoding || 'async'} onError={onError} />;
  }
  const defaultVariant = image.variants.find(v=>v.width>=640)||image.variants[image.variants.length-1];
  return <img
    {...rest}
    src={defaultVariant.url}
    srcSet={image.variants.map(v=>v.url+' '+v.width+'w').join(', ')}
    sizes={rest.loading === 'lazy' ? 'auto, ' + (sizes || '(max-width: 767px) 100vw, 50vw') : (sizes || '(max-width: 767px) 100vw, 50vw')}
    width={width || image.width}
    height={height || image.height}
    decoding={decoding==='sync'?'async':decoding||'async'}
    onError={()=>setFailedSrc(src)}
  />;
}
