import { definePlugin } from '@oxlint/plugins';
import { fileNamedAfterExport } from '#src/features/named-after-export/fileNamedAfterExport.ts';

export default definePlugin({
  meta: { name: 'file-named-after-export' },
  rules: { 'file-named-after-export': fileNamedAfterExport },
});
