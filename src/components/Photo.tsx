import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

interface PhotoProps {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  onFail?: () => void;
  imgProps?: React.ImgHTMLAttributes<HTMLImageElement> & Record<`data-${string}`, string>;
}

/**
 * Responsive image with a reserved aspect ratio and a calm fallback:
 * when the file can't load, the frame keeps its size and shows the description.
 */
export const Photo = forwardRef<HTMLImageElement | null, PhotoProps>(function Photo(
  { src, srcSet, sizes, alt, width, height, className = "", imgClassName = "", priority, onFail, imgProps },
  ref,
) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useImperativeHandle(ref, () => img.current as HTMLImageElement);

  const fail = () => {
    setFailed(true);
    onFail?.();
  };

  // An error can fire before hydration attaches handlers; check once on mount.
  useEffect(() => {
    const el = img.current;
    if (el && el.complete && el.naturalWidth === 0 && el.currentSrc) fail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`photo ${failed ? "photo--failed" : ""} ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      {failed ? (
        <div className="photo__fallback" role="img" aria-label={alt}>
          <span>Image unavailable</span>
        </div>
      ) : (
        <img
          ref={img}
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          className={imgClassName}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          fetchPriority={priority ? "high" : undefined}
          onError={fail}
          {...imgProps}
        />
      )}
    </div>
  );
});
