function f1(): number {
  return 1;
}

function f2(): number {
  return 2;
}

function f3(): number {
  return 3;
}

function f4(): number {
  return 4;
}

function f5(): number {
  return 5;
}

function f6(): number {
  return 6;
}

export function six(): number {
  return f1() + f2() + f3() + f4() + f5() + f6();
}
