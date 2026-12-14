export type TodoStatsService = {
  stats: () => { total: number; completed: number; remaining: number };
};
