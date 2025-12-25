export interface FundData {
  brcode: string;
  promotionName: string;
  serviceId: string;
  loanType: string;
  requiredValue: number;
  requiredNoOfKst: number;
  custId: string;
  custName: string;
  orgId: string;
  approveValue: number;
  noOfKsts: number;
  wfCode: string;
  risk: string;
  riskState: string;
  kstValue: number;
  pTotalAmount: number;
  pAddedValue: number;
  pNetDeliveredToCust: number;
  // Add other properties as needed
}

export interface AuthorityData {
  buttons: Array<{
    btnId: string;
    visibleProperty: string;
  }>;
  enabledTabs: any[];
  // Add other properties as needed
}

export interface ResolvedFundData {
  fund: FundData;
  authority: AuthorityData;
} 