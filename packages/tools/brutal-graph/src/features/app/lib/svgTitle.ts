import { EXPORT_TITLE_HEIGHT, EXPORT_TITLE_SIZE } from '#src/features/app/AppConfig.ts';
import type { ThemePaint } from '#src/features/app/AppTypes.ts';
import { svgAttributes } from '#src/features/app/lib/svgAttributes.ts';
import { svgText } from '#src/features/app/lib/svgText.ts';

type TitleBand = { text: string; width: number; theme: ThemePaint };

const TITLE_INSET = 16;
const RULE_WIDTH = 2;

function ruleMarkup(band: TitleBand): string {
  const y = EXPORT_TITLE_HEIGHT - 1;
  const attributes = svgAttributes({
    x1: 0,
    y1: y,
    x2: band.width,
    y2: y,
    stroke: band.theme.rule,
    'stroke-width': RULE_WIDTH,
  });
  return `<line${attributes}/>`;
}

export function svgTitle(band: TitleBand): string {
  const { theme } = band;
  const style = {
    fill: theme.ink,
    size: EXPORT_TITLE_SIZE,
    weight: '700',
    family: theme.sansFamily,
    opacity: 1,
  };
  const background = svgAttributes({
    width: band.width,
    height: EXPORT_TITLE_HEIGHT,
    fill: theme.chrome,
  });
  const place = { text: band.text, x: TITLE_INSET, y: EXPORT_TITLE_HEIGHT / 2 };
  return `<rect${background}/>${ruleMarkup(band)}${svgText(place, style)}`;
}
