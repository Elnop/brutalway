export function deep4(flags: boolean[]): number {
  if (flags[0]) {
    if (flags[1]) {
      if (flags[2]) {
        if (flags[3]) {
          return 1;
        }
      }
    }
  }
  return 0;
}
