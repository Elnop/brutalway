import type { ReactElement } from 'react';
import type {
  ExternalUse,
  SourceOpener,
  UseLocation,
  UseSection,
  ViewAction,
} from '#src/features/app/AppTypes.ts';

type ExternalUseBlockProps = {
  section: UseSection;
  opener: SourceOpener | null;
  onAction: (action: ViewAction) => void;
};

type UseEntryProps = Omit<ExternalUseBlockProps, 'section'> & { use: ExternalUse };

type LocationEntryProps = { location: UseLocation; opener: SourceOpener | null };

function LocationEntry({ location, opener }: LocationEntryProps): ReactElement {
  if (opener === null) {
    return <span className="bg-use-location bg-mono">{location.text}</span>;
  }
  if (opener.kind === 'link') {
    return (
      <a
        href={opener.url}
        target="_blank"
        rel="noreferrer"
        className="bg-use-location bg-use-open bg-mono"
      >
        {location.text}
      </a>
    );
  }
  return (
    <button type="button" className="bg-use-location bg-use-open bg-mono" onClick={opener.open}>
      {location.text}
    </button>
  );
}

function UseEntry({ use, opener, onAction }: UseEntryProps): ReactElement {
  return (
    <div className="bg-use">
      <button
        type="button"
        title={use.label}
        className="bg-info-item bg-mono"
        onClick={() => onAction({ type: 'select', key: use.key })}
      >
        <span className="bg-ellipsis bg-info-item-label">{use.label}</span>
        <span className="bg-use-kind">{use.kind}</span>
      </button>
      <div className="bg-use-locations">
        {use.locations.map((location) => (
          <LocationEntry key={location.text} location={location} opener={opener} />
        ))}
      </div>
    </div>
  );
}

export function ExternalUseBlock({
  section,
  opener,
  onAction,
}: ExternalUseBlockProps): ReactElement {
  return (
    <div className="bg-info-list">
      <div className="bg-info-list-title">{section.label}</div>
      {section.uses.length === 0 && <div className="bg-info-empty">{section.empty}</div>}
      {section.uses.map((use) => (
        <UseEntry key={use.key} use={use} opener={opener} onAction={onAction} />
      ))}
    </div>
  );
}
