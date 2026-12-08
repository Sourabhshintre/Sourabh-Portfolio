import { Placeholder, isPlaceholder } from '../models/portfolio.model';

export interface FoundPlaceholder {
  /** Dot path inside the data, e.g. "achievements.3.title". */
  readonly path: string;
  readonly label: string;
}

/** Walks any data structure and lists every placeholder still waiting for real content. */
export function collectPlaceholders(value: unknown, path = ''): FoundPlaceholder[] {
  if (isPlaceholder(value)) {
    return [{ path, label: (value as Placeholder).label }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, i) => collectPlaceholders(item, path ? `${path}.${i}` : String(i)));
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, item]) =>
      collectPlaceholders(item, path ? `${path}.${key}` : key),
    );
  }
  return [];
}
