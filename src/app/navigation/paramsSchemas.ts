import * as v from 'valibot';

import type { RootStackParamList } from './types';

const paramsSchemas = {
  RepoDetails: v.object({
    owner: v.pipe(v.string(), v.nonEmpty()),
    name: v.pipe(v.string(), v.nonEmpty()),
  }),
} satisfies Partial<{
  [K in keyof RootStackParamList]: v.GenericSchema<unknown, RootStackParamList[K]>;
}>;

export function getSchemaForRoute(routeName: string): v.GenericSchema | undefined {
  return (paramsSchemas as Record<string, v.GenericSchema | undefined>)[routeName];
}
