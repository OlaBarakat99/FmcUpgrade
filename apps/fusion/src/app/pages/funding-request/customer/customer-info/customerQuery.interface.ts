export class customerQueryModel{

  constructor(
    public CustomerInformationQuery:CustomerInformationQuery=null,
    public creditInformationQuery:CreditInformationQuery=null,
    public creditStatusInformationQuery:CreditStatusInformationQuery=null,
    public workplaceInformationQuery:WorkplaceInformationQuery=null,
  ){}
}

// CUSTOMER INFORMATION INTERFACES !!==
export class CustomerInformationQuery {
  constructor(
    public customerInformation:CustomerInformation=null,
    public idAddressInformation:IdAddressInformation=null,
    public addressInformation:AddressInformation=null,
    public contactInformation:ContactInformation=null,

  ){}
}
export class CustomerInformation {
  constructor(
    public lastUpdateDate: Date = null,
    public custno: number = null,
    public fullname: string = null,
    public nickname: string = null,
    public idNumber: string = null,
    public idIssueDate: Date = null,
    public idExpDate: Date = null,
    public birthdate: Date = null,
    public custAge: number = null,
    public genderDescr: string = null,
    public lifeStatusDescr: string = null,
    public qualification: string = null,
    public healthDescr: string = null,
    public socialDescr: string = null,
    public noOfChildren: number = null,
    public religionDescr: string = null,
    public nationDescr: string = null,
    public carLicenseDescr: string = null,
    public clubCardDescr: string = null
  ) {}
}
export class IdAddressInformation {
  constructor(
    public idCountryName: string = null,
    public idStateName: string = null,
    public idCityName: string = null,
    public idVillageName: string = null,
    public idStreet: string = null,
    public idBuildingNo: string = null,
    public idFloorNo: string = null,
    public idFlatNo: string = null,
    public idAdd: string = null
  ) {}
}
export class AddressInformation {
  constructor(
    public homeCountryName: string = null,
    public homeStateName: string = null,
    public homeCityName: string = null,
    public homeVillageName: string = null,
    public homeStreet: string = null,
    public homeBuildingNo: string = null,
    public homeFloorNo: string = null,
    public homeFlatNo: string = null,
    public homeMark: string = null,
    public homeAdd: string = null
  ) {}
}
export class ContactInformation {
  constructor(
    public phoneNo1: string = null,
    public phoneNo2: string = null,
    public eMail: string = null
  ) {}
}
//====================!!



// CreditInformation INTERFACES !!==
export class CreditInformationQuery {
  constructor(
    public creditInformation:CreditInformation=null,
    public grantCreditInformation:GrantCreditInformation=null,
    public iScoreInformation:IScoreInformation=null,
  ){}
}
export class CreditInformation {
  constructor(
    public noOfSrvActive: number = null,
    public totalSrvAmounts: number = null,
    public totalSrvDues: number = null,
    public noOfKstLate: number = null,
    public noOfDaysLate: number = null,
    public highestNoOfDaysLate: number = null,
    public noOfSrvClosed: number = null,
    public noOfSrvClosedEarly: number = null,
    public noOfSrvRejected: number = null,
    public lastRejectedReason: string = null,
    public noOfSrvWriteoff: number = null,
    public firstServiceClosedPeriod: number = null
  ) {}
}
export class GrantCreditInformation {
  constructor(
    public noOfSrvActiveAsGrant: number = null,
    public totalSrvAmountsAsGrant: number = null,
    public totalSrvDuesAsGrant: number = null,
    public noOfSrvClosedAsGrant: number = null,
    public noOfSrvClosedEarlyAsGrant: number = null,
    public noOfSrvRejectedAsGrant: number = null,
    public riskRateAsGrant: number = null,
    public noOfKstLateAsGrant: number = null,
    public noOfDaysLateAsGrant: number = null,
    public noOfSrvWriteoffAsGrant: number = null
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


// ========================!!



// CreditStatusInformation InterFaces !!==
export class CreditStatusInformationQuery {
  constructor(
    public creditStatusInformation:CreditStatusInformation=null,
    public guaranteesInformation:GuaranteesInformation=null,
  ){}
}
export class CreditStatusInformation {
  constructor(
    public blacklistStatusDescr: string = null,
    public blackListDate: Date = null,
    public legalStautsDescr: string = null,
    public riskRate: number = null,
    public totalCreditAmt: number = null,
    public usedCreditAmt: number = null
  ) {}
}

export class GuaranteesInformation {
  constructor(
    public grantsTotalAmt: number = null,
    public grantsFinalAmt: number = null,
    public grantsNoSrvRelated: number = null,
    public grantsSrvRelatedAmt: number = null,
    public grantsEndDate: Date = null
  ) {}
}



// ========================!!


//  WorkplaceInformation InterFaces     !!==
export class WorkplaceInformationQuery {
  constructor(
    public workplaceInformation:WorkplaceInformation=null,
  ){}
}
export class WorkplaceInformation {
  constructor(
    public code1Name: string = null,
    public code2Name: string = null,
    public code3Name: string = null,
    public workCompanyName: string = null,
    public workPlace: string = null,
    public cifWorkMonthSalary: number = null,
    public cifWorkOthrRev: number = null,
    public cifWorkPayments: number = null,
    public cifWorkNetIncome: number = null
  ) {}
}

// ========================!!
