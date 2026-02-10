/**
 * Project Euler #12
 * 
 * Using T_n = n * (n + 1) / 2 
 * 
 */
type PrimeState = Readonly<{
  limit: number;                  // sieve coverage: primes valid up to this
  primes: ReadonlyArray<number>;  // list of primes <= limit
}>;

type WithState<S, A> = readonly [A, S];

type StepResult = Readonly<{
  state: PrimeState;
  found?: number;
}>;

const initIsPrime = (limit: number): Uint8Array => {
  const a = new Uint8Array(limit + 1);
  a.fill(1);
  if (limit >= 0) a[0] = 0;
  if (limit >= 1) a[1] = 0;
  return a;
};

const triangleValue = (n: number): number => (n * (n + 1)) / 2;

const markComposites = (isPrime: Uint8Array, limit: number): Uint8Array => {
  for (let p = 2; p * p <= limit; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m <= limit; m += p) isPrime[m] = 0;
    }
  }
  return isPrime;
};

const collectPrimes = (isPrime: Uint8Array, limit: number): ReadonlyArray<number> =>
  Array
    .from({ length: Math.max(0, limit - 1) }, (_, i) => i + 2)
    .filter((n) => isPrime[n] === 1);

const buildPrimesUpTo = (limit: number): ReadonlyArray<number> =>
  limit < 2 
    ? [] 
    : collectPrimes(
        markComposites(
          initIsPrime(limit), limit
        ), 
        limit
    );


const ensurePrimesUpTo = (needed: number) =>
  (s: PrimeState): PrimeState => {
    if (needed <= s.limit) {
      return s;
    }
    const limit = Math.max(needed, s.limit * 2);
    return {
      limit,
      primes: buildPrimesUpTo(limit)
    }
}

const numDivisors = (n: number) =>
  (s: PrimeState): WithState<PrimeState, number> => {
  if (n === 1) return [1, s];

  let x = n;
  const s1 = ensurePrimesUpTo(Math.floor(Math.sqrt(x)))(s);

  let total = 1;
  for (const p of s1.primes) {
    if (p * p > x) break;
    if (x % p !== 0) continue;

    let exp = 0;
    // I think the first time I have used "do...while" in JS
    do {
      x = Math.floor(x / p);
      exp++;
    } while (x % p === 0);

    total *= (exp + 1);
  }

  return [
    x > 1 ? total * 2 : total, 
    s1
  ];
};

const triangleParts = (n: number): readonly [number, number] => {
  if (n % 2 === 0) return [n/2, n+1];
  return [n, (n + 1)/2];
}

const step = (N: number) => (n: number) => (s: PrimeState): StepResult => {
  const [a, b] = triangleParts(n);
  const [da, s1] = numDivisors(a)(s);
  const [db, s2] = numDivisors(b)(s1);
  if (da * db > N) {
    return { state: s2, found: triangleValue(n) };
  }
  return { state: s2 };
}

const initPrimeState: PrimeState = { limit: 1, primes: [] };

const solve = (N: number): number => {
  let state = initPrimeState;
  for (let n = 1; ; n++) {
    const { found, state: newState} = step(N)(n)(state);
    state = newState;
    if (found !== undefined) {
      return found;
    }
  }
};

console.log(solve(500));
