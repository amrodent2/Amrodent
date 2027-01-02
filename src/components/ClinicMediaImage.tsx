import {ResponsiveImage} from './ResponsiveImage';
import {useState} from 'react';

interface ClinicMediaImageProps {
  authenticSrc?: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  onAssetStatusChange?: (isAuthentic: boolean) => void;
}

/**
 * Loads the clinic's authentic local photograph first (/media/images/...).
 * When the original file has not yet been placed in /public/media/images/,
 * renders the refined architectural preview image cleanly without broken frames.
 */
export function ClinicMediaImage({
  authenticSrc,
  fallbackSrc,
  alt,
  className = '',
  priority = false,
  sizes,
  onAssetStatusChange,
}: ClinicMediaImageProps) {
  const [src, setSrc] = useState<string>(authenticSrc || fallbackSrc);
  const [failedAll, setFailedAll] = useState(false);

  if (failedAll) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-[#E8DFD0] to-[#D8CBB6] text-[#191919] p-6 text-center text-sm ${className}`}
      >
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <ResponsiveImage
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      sizes={sizes}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={() => {
        if (onAssetStatusChange) {
          onAssetStatusChange(Boolean(authenticSrc && src === authenticSrc));
        }
      }}
      onError={() => {
        if (src !== fallbackSrc) {
          setSrc(fallbackSrc);
          if (onAssetStatusChange) onAssetStatusChange(false);
        } else {
          setFailedAll(true);
        }
      }}
      className={className}
    />
  );
}
