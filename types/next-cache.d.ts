declare module 'next/cache' {
  export function cacheLife(profile: 'default'): void;
  export function cacheLife(profile: 'seconds'): void;
  export function cacheLife(profile: 'minutes'): void;
  export function cacheLife(profile: 'hours'): void;
  export function cacheLife(profile: 'days'): void;
  export function cacheLife(profile: 'weeks'): void;
  export function cacheLife(profile: 'max'): void;
  export function cacheLife(profile: {
    stale?: number;
    revalidate?: number;
    expire?: number;
  }): void;
  export function cacheLife(profile: 'default' | 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'max' | { stale?: number; revalidate?: number; expire?: number; }): void;

  export const unstable_cacheLife: typeof cacheLife;
}
