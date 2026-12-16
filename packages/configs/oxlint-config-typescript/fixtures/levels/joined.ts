export function joined(active: boolean, part: string): string[] {
  return [
    ['a b c', 'd e f'].join(' '),
    [`a b c`, `d e f`].join(' '),
    ['a b c', `d e f`].join(),
    ['btn', active ? 'on' : ''].join(' '),
    [part, 'b'].join(),
    ['a'].join(' '),
    [`a ${part}`, 'b'].join(' '),
    [].join(' '),
    ['a', 'b'].map(String).join(' '),
    ['a b c', 'd e f'].toString(),
  ];
}
