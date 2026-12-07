import axios from 'axios';
import { debounce } from 'lodash/fp';
import { readFile } from 'node:fs/promises';

export function useCounter(id: string, url: string): number {
  fetch(`/api/counters/${id}`);
  axios.get('https://api.counter.dev/v1/total?fresh=1');
  axios.post(url);
  void [debounce, readFile];
  return 0;
}
