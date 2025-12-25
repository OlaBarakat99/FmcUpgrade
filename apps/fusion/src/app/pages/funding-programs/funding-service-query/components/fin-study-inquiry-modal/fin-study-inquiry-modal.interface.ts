export class MicroFinancialStudyData {
  constructor(public microFinancialStudyTab: MicroFinancialStudyTab = null) {}
}
export class MicroFinancialStudyTab {
  constructor(
    public branchInformation: BranchInformation,
    public orgInformation: OrgInformation,
    public operationInformation: OperationInformation,
    public iScoreInformation: IScoreInformation
  ) {}
}
export class IScoreInformation {
  constructor(
    public iscoreOpenAccCnt: number = null,
    public iscoreOpenAccOutstading: number = null,
    public iscoreOpenAccUnearnedInt: number = null,
    public iscoreOpenAccKstAmt: number = null,
    public iscoreOpenAccNoofksts: number = null,
    public iscoreClosedAccountsCnt: number = null,
    public iscoreLeagalAccountsCnt: number = null,
    public iscoreNegativeListCnt: number = null,
    public iscoreMaxNdpd: number = null,
    public iscoreOpenAccOverdueamt: number = null,
    public iscoreWrittenoffCnt: number = null
  ) {}
}

export class OperationInformation {
  constructor(
    public capitalRound: string | null = null,
    public totalRevenue: string | null = null,
    public costExpenses: string | null = null,
    public netIncome: string | null = null,
    public actvCap: string | null = null,
    public actvWorkerM: string | null = null,
    public actvWorkerF: string | null = null,
    public temporaryEmployment: string | null = null,
    public orgStateName: string | null = null,
    public orgCityName: string | null = null,
    public orgVillageName: string | null = null,
    public currentRatio: string | null = null
  ) {}
}
export class BranchInformation {
  constructor(
    public serviceId: string | null = null,
    public branchName: string | null = null,
    public brRiskRate: string | null = null,
    public loCodeName: string | null = null,
    public loHireMonths: string | null = null,
    public loExperienceMonths: string | null = null,
    public loRiskRate: string | null = null,
    public entryDate: string | null = null
  ) {}
}
export class OrgInformation {
  constructor(
    public custId: string | null = null,
    public custName: string | null = null,
    public fundReason: string | null = null,
    public orgName: string | null = null,
    public orgTypeDescr: string | null = null,
    public orgRegNo: string | null = null,
    public orgTaxFileNo: string | null = null,
    public orgEconCode1Descr: string | null = null,
    public orgEconCode2Descr: string | null = null,
    public orgEconCode3Descr: string | null = null,
    public activityDesc: string | null = null,
    public orgPracticeStartDate: string | null = null,
    public address: string | null = null
  ) {}
}
