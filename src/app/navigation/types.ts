export type RootStackParamList = {
  Search: undefined;
  RepoDetails: { owner: string; name: string };
  InvalidRoute: { intendedRouteName: string; reason: string };
};
