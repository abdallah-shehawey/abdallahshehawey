interface ArtFigureProps {
  /** File stem in public/art; each drawing has a wide, a medium and a mobile version. */
  name: "v2x" | "pinout";
  alt: string;
  /** Size of the wide version, to reserve its space. */
  width: number;
  height: number;
  /** Viewport width from which the wide version is legible in its slot. */
  wideFrom: number;
  className?: string;
}

/* The animated drawings from my GitHub profile README, in this site's colours.
   branding/import-art.py brings them over; don't edit the files by hand. */
const ArtFigure = ({ name, alt, width, height, wideFrom, className = "" }: ArtFigureProps) => (
  <picture>
    <source media="(max-width: 639px)" srcSet={`/art/${name}-mobile.svg`} />
    <source media={`(max-width: ${wideFrom - 1}px)`} srcSet={`/art/${name}-medium.svg`} />
    <img
      src={`/art/${name}.svg`}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      className={`w-full h-auto ${className}`}
    />
  </picture>
);

export default ArtFigure;
