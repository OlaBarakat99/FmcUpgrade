export interface CardRow {
  scoringId: number;
  fieldId: number;
  operatorId: number;
  score: number;
  value1: string;
  value2: string;
  tabId: number;
  subQueries: [];
}

export interface Card {
  activeStatus: string;
  queries: CardRow[];
  data: CardRow[];
  riskCat: number;
}

export interface CriteriaSetup {
  prodType: number;
  loanType: number;
  data: Card[];
}
