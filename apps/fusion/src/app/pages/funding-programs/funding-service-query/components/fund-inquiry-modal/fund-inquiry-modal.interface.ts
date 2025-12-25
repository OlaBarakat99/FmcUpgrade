export class FundInquiryData {
  constructor(public fundInquiryTab: FundInquiryTab = null) {}
}
export class FundInquiryTab {
  constructor(
    public branchDetails: BranchDetails,
    public customerDetails: CustomerDetails,
    public fundDetails: FundDetails,
    public fundGivenDetails: FundGivenDetails,
    public loanDetails: LoanDetails,
    public earlySettlementDebt: EarlySettlementDebt,
    public offloadingData : OffloadingData
  ) {}
}

export class BranchDetails {
  constructor(
    public branchName: string,
    public bmCodeName: string,
    public tlCodeName: string,
    public loCodeName: string,
    public telerName: string
  ) {}
}

export class CustomerDetails {
  constructor(
    public custName: string,
    public custno: string,
    public custId: string,
    public renewDescr: string
  ) {}
}

export class FundDetails {
  constructor(
    public serviceId: string,
    public loanName: string,
    public promotionName: string,
    public srvStatusName: string,
    public layerName: string,
    public groupId: string,
    public prodName: string,
    public merchantName: string,
    public legalActionDescr: string,
    // public offloadingTypeDescr: string,
    public issueSrcDescr: string,
    public fundingSourceDescr: string,
    public insLifeCoDescr: string,
    public insDebtCoDescr: string,
    public archiveCode: string
  ) {}
}

export class FundGivenDetails {
  constructor(
    public approveValue: number,
    public addedValue: number,
    public profitValue: number,
    public kstAmt: number,
    public totalAmount: number,
    public requiredValue: number,
    public netDeliverToCust: number,
    public noOfKsts: number,
    public noOfMonths: number,
    public rate: number,
    public issueDate: string,
    public openDate: string,
    public fkstDate: string,
    public lkstDate: string,
    public expireDate: string
  ) {}
}

export class LoanDetails {
  constructor(
    public balValue: number,
    public debtDues: number,
    public remPenaltyAmt: number,
    public lateNoOfKst: number,
    public lateKstDate: string,
    public remNoOfKst: number,
    public totalDebts: number,
    public customerCrBalance: number,
    public netTotalDebts : number,
    public entryAppCommAmt: number,
    public customerPindingBalance: number,
    public rescheduleDate: string
  )  {}
}

export class EarlySettlementDebt {
  constructor(
    public earlyPaymentRequired: number,
    public netEarlyPaymentRequired : number,
    public earlyIntRate: number,
    public earlyIntAmt: number,
    public earlyKstIntPayed: number,
  ) {}
}


export class OffloadingData {
  constructor(
    public offloadingTypeDescr: string,
    public offloadingBanknoName : string,
    public offloadingAppdate: string,
  ) {}
}