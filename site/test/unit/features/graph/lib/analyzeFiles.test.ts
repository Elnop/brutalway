import { describe, expect, it } from 'vitest';
import { analyzeFiles } from '@/features/graph/lib/analyzeFiles.ts';

describe('analyzeFiles', () => {
  it('builds a graph from three in-memory files', async () => {
    const graph = await analyzeFiles({
      'a.ts': "import './b.ts';",
      'b.ts': "import './c.css';",
      'c.css': 'body {}',
    });

    expect(graph.files).toHaveLength(3);
    expect(graph.edges).toHaveLength(2);
  });
});
