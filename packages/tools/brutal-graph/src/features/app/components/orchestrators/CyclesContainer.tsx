import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { CYCLES_TEXTS } from '#src/features/app/AppConfig.ts';
import type { CyclesActions, CyclesBinding } from '#src/features/app/AppTypes.ts';
import type {
  CyclesContainerProps,
  ExportBinding,
} from '#src/features/app/components/ComponentTypes.ts';
import {
  CyclesDetails,
  CyclesDrawing,
  CyclesFoot,
  CyclesList,
  CyclesSelect,
} from '#src/features/app/components/orchestrators/CyclesPanels.tsx';
import { AppHeader } from '#src/features/app/components/presenters/AppHeader.tsx';
import { EmptyFinding } from '#src/features/app/components/presenters/EmptyFinding.tsx';
import { FocusFrame } from '#src/features/app/components/presenters/FocusFrame.tsx';
import { LegendBar } from '#src/features/app/components/presenters/LegendBar.tsx';
import { useCyclesExport } from '#src/features/app/hooks/useCyclesExport.ts';
import { useCyclesModel } from '#src/features/app/hooks/useCyclesModel.ts';
import { useFindingKeys } from '#src/features/app/hooks/useFindingKeys.ts';
import { cyclesHandlers } from '#src/features/app/lib/cyclesHandlers.ts';
import { cyclesHeader } from '#src/features/app/lib/cyclesHeader.ts';
import { cyclesKeyHandlers } from '#src/features/app/lib/cyclesKeyHandlers.ts';
import { cyclesLegend } from '#src/features/app/lib/cyclesLegend.ts';
import { focusTrail } from '#src/features/app/lib/focusTrail.ts';
import { projectName } from '#src/features/app/lib/projectName.ts';

type CyclesScreenProps = {
  app: CyclesContainerProps;
  binding: CyclesBinding;
  actions: CyclesActions;
  exporter: ExportBinding;
};

type CyclesHeaderProps = Omit<CyclesScreenProps, 'exporter'> & {
  exporter?: ExportBinding | undefined;
};

function CyclesHeader({ app, binding, actions, exporter }: CyclesHeaderProps): ReactElement {
  return (
    <AppHeader
      header={cyclesHeader(app.graph, binding.state, binding.model)}
      trail={focusTrail(projectName(app.title, app.graph), CYCLES_TEXTS.title)}
      slots={app}
      exporter={exporter}
      onAction={actions.onHeader}
    />
  );
}

function CyclesEmpty({ app, binding, actions }: CyclesScreenProps): ReactElement {
  return (
    <EmptyFinding
      header={<CyclesHeader app={app} binding={binding} actions={actions} />}
      title={CYCLES_TEXTS.empty}
      hint={CYCLES_TEXTS.emptyHint}
      home={{ label: CYCLES_TEXTS.home, onHome: app.onHome }}
    />
  );
}

function CyclesScreen(screen: CyclesScreenProps): ReactElement {
  const { app, binding, actions } = screen;
  const legend = <LegendBar legend={cyclesLegend(app.graph, binding.model)} />;
  return (
    <FocusFrame
      header={<CyclesHeader {...screen} />}
      list={<CyclesList binding={binding} />}
      select={<CyclesSelect binding={binding} />}
      drawing={<CyclesDrawing app={app} binding={binding} />}
      foot={{ legend, actions: <CyclesFoot binding={binding} actions={actions} /> }}
      details={<CyclesDetails app={app} binding={binding} actions={actions} />}
    />
  );
}

export function CyclesContainer(app: CyclesContainerProps): ReactElement {
  const binding = useCyclesModel(app.graph, app.link);
  const keys = useMemo(() => cyclesKeyHandlers(binding.dispatch), [binding.dispatch]);
  useFindingKeys(keys);
  const actions = cyclesHandlers(app, binding);
  const exporter = useCyclesExport(app, binding.model);
  const screen = { app, binding, actions, exporter };
  return binding.model.cycles.length === 0 ? (
    <CyclesEmpty {...screen} />
  ) : (
    <CyclesScreen {...screen} />
  );
}
