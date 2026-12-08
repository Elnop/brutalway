import type { Rect } from '#src/features/app/AppTypes.ts';

export type FakeElement = {
  tag: string;
  classes: string[];
  attributes: Record<string, string>;
  text: string;
  styles: Record<string, string>;
  box: Rect;
  textBox: Rect;
  layoutWidth: number;
  clipWidth: number;
  clipHeight: number;
  children: FakeElement[];
};

export type FakeInit = Partial<FakeElement> & { tag: string };
