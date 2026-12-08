import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { HotActions, HotBinding } from '#src/features/app/AppTypes.ts';
import type {
  ExportBinding,
  HotContainerProps,
} from '#src/features/app/components/ComponentTypes.ts';
import { HotList, HotSelect } from '#src/features/app/components/orchestrators/HotPanels.tsx';
import {
  FileDetails,
  FindingFoot,
} from '#src/features/app/components/orchestrators/FindingPanels.tsx';
import { AppHeader } from '#src/features/app/components/presenters/AppHeader.tsx';
import { EmptyFinding } from '#src/features/app/components/presenters/EmptyFinding.tsx';
import { FocusFrame } from '#src/features/app/components/presenters/FocusFrame.tsx';
import { HotColumns } from '#src/features/app/components/presenters/HotColumns.tsx';
import { LegendBar } from '#src/features/app/components/presenters/LegendBar.tsx';
import { useFindingKeys } from '#src/features/app/hooks/useFindingKeys.ts';
import { useHotExport } from '#src/features/app/hooks/useHotExport.ts';
import { useHotModel } from '#src/features/app/hooks/useHotModel.ts';
import { useHotPaging } from '#src/features/app/hooks/useHotPaging.ts';
import { focusTrail } from '#src/features/app/lib/focusTrail.ts';
import { hotDrawingLegend } from '#src/features/app/lib/hotDrawingLegend.ts';
import { hotHandlers } from '#src/features/app/lib/hotHandlers.ts';
import { hotHeader } from '#src/features/app/lib/hotHeader.ts';
import { findingKeyHandlers } from '#src/features/app/lib/findingKeyHandlers.ts';
import { hotView } from '#src/features/app/lib/hotView.ts';
import { projectName } from '#src/features/app/lib/projectName.ts';

type HotScreenProps = {
  app: HotContainerProps;
  binding: HotBinding;
  actions: HotActions;
  exporter: ExportBinding;
};

type HotHeaderProps = Omit<HotScreenProps, 'exporter'> & { exporter?: ExportBinding | undefined };

function HotHeader({ app, binding, actions, exporter }: HotHeaderProps): ReactElement {
  return (
    <AppHeader
      header={hotHeader(app.graph, binding.state, binding.model)}
      trail={focusTrail(projectName(app.title, app.graph), HOT_TEXTS.title)}
      slots={app}
      exporter={exporter}
      onAction={actions.onHeader}
    />
  );
}

function HotEmpty({ app, binding, actions }: HotScreenProps): ReactElement {
  return (
    <EmptyFinding
      header={<HotHeader app={app} binding={binding} actions={actions} />}
      title={HOT_TEXTS.empty}
      hint={HOT_TEXTS.emptyHint}
      home={{ label: HOT_TEXTS.home, onHome: app.onHome }}
    />
  );
}

function HotScreen(screen: HotScreenProps): ReactElement {
  const { app, binding, actions } = screen;
  const paging = useHotPaging(binding.model.index);
  const view = hotView(app.graph, binding);
  return (
    <FocusFrame
      header={<HotHeader {...screen} />}
      list={<HotList app={app} binding={binding} paging={paging} />}
      select={<HotSelect app={app} binding={binding} />}
      drawing={<HotColumns view={view} model={binding.model} />}
      foot={{
        legend: <LegendBar legend={hotDrawingLegend(app.graph, binding.model)} />,
        actions: <FindingFoot binding={binding} texts={HOT_TEXTS} onJump={actions.onJump} />,
      }}
      details={
        <FileDetails
          graph={app.graph}
          binding={binding}
          sources={app.sources}
          onAction={actions.onInfo}
        />
      }
    />
  );
}

export function HotContainer(app: HotContainerProps): ReactElement {
  const binding = useHotModel(app.graph, app.link);
  const keys = useMemo(() => findingKeyHandlers(binding.dispatch), [binding.dispatch]);
  useFindingKeys(keys);
  const actions = hotHandlers(app, binding);
  const exporter = useHotExport(app, binding);
  const screen = { app, binding, actions, exporter };
  return binding.model.centre === null ? <HotEmpty {...screen} /> : <HotScreen {...screen} />;
}
