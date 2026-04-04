export type MatchStackParamList = {
  Home: undefined;
  CreateMatch: undefined;
  Scoring: { matchId: number };
};

export type HistoryStackParamList = {
  HistoryList: undefined;
  Scorecard: { matchId: number };
};

export type RootTabParamList = {
  MatchTab: undefined;
  HistoryTab: undefined;
};
