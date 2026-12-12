import type { HeadingMarker } from "./markdoc";

/** Custom heading component that generates an anchor to link to */
export const Heading = ({
  id,
  children,
  level,
}: {
  children: React.ReactNode;
  id: string | undefined;
  level: number;
}) => {
  // biome-ignore lint/suspicious/noExplicitAny: `keyof JSX.IntrinsicElements` no longer works, whatever
  const Tag = `h${level}` as any;
  return (
    <Tag id={id}>
      {children}
      {id && level > 1 && (
        <a href={`#${id}`} className="heading-anchor">
          #
        </a>
      )}
    </Tag>
  );
};

export const TableOfContents = (headingMarkers: Array<HeadingMarker>) => () => (
  <ol className="table-of-contents">
    {headingMarkers
      .filter(({ level }) => level > 1)
      .map((marker) => (
        <li key={marker.id}>
          <a href={`#${marker.id}`}>{marker.title}</a>
        </li>
      ))}
  </ol>
);
