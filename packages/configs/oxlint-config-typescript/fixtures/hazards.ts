export function hazards(input: number, items: number[]): number {
  var total = 0;
  let fixed = 1;
  if (input == fixed) {
    total = eval('1');
  }
  let left = 0;
  let right = 0;
  left = right = input;
  if (total = left) {
    total += right;
  }
  switch (input) {
    case 1:
      total += 1;
    case 2:
      break;
    default:
      break;
  }
  for (const index in items) {
    items.push(total + Number(index));
  }
  throw 'failed';
}
