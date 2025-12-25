export interface FundInfo {
  prodType: number;
  loanType: string | null;
  ticketId: string | null;
  reqAmount: number;
  reqNoOfksts: number;
  idno: string | null;
  customerName: string | null;
  orgId: string | null;
  approvedAmount: number | null;
  approvedNoOfksts: number | null;
  serviceId: string | null;
  wfCode: string | null;
  risk: string | null;
  riskState: string | null;
  kstValue: number | null;
  pTotalAmount: number | null;
  pAddedValue: number | null;
  pNetDeliveredToCust: number | null;
  fundingTotalAmount: number | null;
  approveValue: number | null;
  promotionName: string;
  brCode: string | null;
  templates: any[];
}

export interface FundPersonalState {
  fundInfo: FundInfo;
  currentStepId: string;
  currentStageId: string;
  isEditMode: 'INSERT' | 'UPDATE';
}
export interface FundPersonalInfo {
  ticketId: string;
  serviceId: string;
  idno: string;
  customerName: string;
  orgId: string | null;
  loanType: string;
  reqAmount: number;
  reqNoOfksts: number;
  prodType: number;
  risk?: string;
  riskState?: string;
  kstValue?: number;
  fundingTotalAmount?: number;
}

export interface ProductType {
  loanType: string;
  orgFlag: string;
  requiredAmt: number;
  requiredNoOfKst: number;
}

export interface WfActionData {
  ticketId: string | null;
  serviceId: string | null;
  prodType: number;
  comment: string;
  amount: number | null;
  noOfksts: number | null;
  stageId: string | null;
}
