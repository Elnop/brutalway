import { basename, extname, relative } from 'node:path';
import { vendoredFolder } from '#src/shared/vendored/vendoredFolder.ts';

export function vendoredEditMessage(
  root: string,
  file: string,
  vendored: string[],
): string | undefined {
  const fromRoot = relative(root, file);
  const folder = vendoredFolder(fromRoot, vendored);
  if (folder === undefined) return undefined;
  const intro = [
    `${fromRoot} was copied from a registry into ${folder}/.`,
    'It is never edited by hand: the registry can replace it at any time.',
  ].join(' ');
  if (!fromRoot.startsWith(`${folder}/shadcn/`)) {
    return `${intro} Run the registry's CLI again to update it, and write your own code in src/.`;
  }
  const name = basename(fromRoot, extname(fromRoot));
  return [
    intro,
    `To update it, run npx shadcn add ${name} --overwrite.`,
    'To restyle it, edit the tokens in src/app/globals.css or add a rule on its data-slot.',
    'Or pass a class from the component that uses it.',
    'For a variant shadcn does not have, write a component in src/ that wraps it.',
  ].join(' ');
}
