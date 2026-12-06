import type { ReactElement } from 'react';
import type { PanelList, ViewAction } from '#src/features/app/AppTypes.ts';

type InfoListBlockProps = { list: PanelList; onAction: (action: ViewAction) => void };

export function InfoListBlock({ list, onAction }: InfoListBlockProps): ReactElement {
  return (
    <div className="bg-info-list">
      <div className="bg-info-list-title">{list.label}</div>
      {list.items.length === 0 && list.empty !== '' && (
        <div className="bg-info-empty">{list.empty}</div>
      )}
      <div className="bg-info-items">
        {list.items.map((item) => (
          <button
            key={item.id}
            type="button"
            title={item.label}
            className="bg-info-item bg-mono"
            onClick={() => onAction(item.action)}
          >
            <span aria-hidden="true" className={`bg-swatch bg-info-swatch ${item.swatch}`} />
            <span className="bg-ellipsis bg-info-item-label">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
