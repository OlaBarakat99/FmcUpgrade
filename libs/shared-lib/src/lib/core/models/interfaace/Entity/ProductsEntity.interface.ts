export interface ProductsEntity {
  product: ProductModel;
  productsLayers: productsLayersEntity[];
  productsPenaltyEntities: ProductsPenaltyEntities;
  productsRenewEntity: productsRenewEntity;
  productsGlsEntities: ProductsGlsEntities[];
  /** for additional data */
  productsFundEntities: ProductsFundsEntities[];
  /** for additional data */
  productsIssueSourceEntities: ProductsIssueSourceEntities[];
  /** for additional data */
  productsInsuranceCoEntities: ProductsInsuranceCoEntities[];
}

export interface ProductModel {
  autoKstUpdatePayFlag?: string;
  changeLayers?: string;
  cifGender?: string;
  creditLimitFlag?: string;
  currency?: number;
  custAgeFrom?: number;
  custAgeTo?: number;
  custBeGrant?: string;
  endDate?: string;
  fromNoofkst?: number;
  gracePeriodKstdate?: number;
  gracePeriodType?: string;
  hangAfterDays?: number;
  kstDayStart?: string;
  kstDdStart?: number;
  kstPeriodType?: string;
  kstPeriodValue?: number;
  kstRoundUpto?: number;
  legalAfterDays?: number;
  loanType?: number;
  multiServicePerCust?: string;
  nameAr?: string;
  nameEn?: string;
  penaltyFlag?: string;
  penaltyMaxMethod?: string;
  penaltyMaxPerKst?: number;
  prodNameAr?: string;
  prodNameEn?: string;
  prodType?: number;
  prodCategory:number;
  startDate?: string;
  toNoofkst?: number;
  topupActive?: string;
  kstUploadManually?: string;
  collectionDaysFrom?: number;
  collectionDaysTo?: number;
  collectionDaysFromSep?: number;
  collectionDaysToSep?: number;
  collectionReviewFlag?: number;
  segmentationFlag?: string;
  orgFlag ?: string;
}

export interface ProductsGlsEntities {
  custGlno?: number;
  earlyRevGlno?: number;
  intHangCustGlno?: number;
  intHangGlno?: number;
  intHangGlsub?: number;
  intRevGlno?: number;
  intRevGlsub?: number;
  intValGlno?: number;
  latGlno?: number;
  loanType?: number;
  penaltyRevGlno?: number;
  penaltyRevSubgl?: number;
  prodType?: number;
  srvGlno?: number;
  srvReqCommGlno?: number;
  valGlno?: number;
}

export interface ProductsPenaltyEntities {
  calcMethod: string;
  calcPeriod: string;
  detailsl?: ProductsPenaltyDetailsEntities[];
}
export interface ProductsPenaltyDetailsEntities {
  fromDay?: number;
  fromKstAmt?: number;
  loanType?: number;
  penaltyAmt?: number;
  penaltyCode?: number;
  penaltyRate?: number;
  prodType?: number;
  toDay?: number;
  toKstAmt?: number;
}

export interface productsRenewEntity {
  lastExpdateInMm?: number;
  loanType?: number;
  noofdaysLatePerKst?: number;
  prodType?: number;
  requiredAmtRate?: number;
  riskRateFrom?: number;
  riskRateTo?: number;
}
export interface productsLayersEntity {
  fromAmount?: number;
  hiRiskIntCode?: number;
  layerCode?: number;
  loanType?: number;
  lowRiskIntCode?: number;
  maxCashIssue?: number;
  maxOfGrantors?: number;
  maxPayIssue?: number;
  midRiskIntCode?: number;
  nameAr?: string;
  nameEn?: string;
  prodType?: number;
  toAmount?: number;
  wfCode?: number;
  productExpensesEntitieslist: ProductExpensesEntity[];
  productTmpReportsEntities: ProductTmpReportsEntities[];
  productsDocsDatas: productsDocsDatasEntity[];
}

export interface ProductExpensesEntity {
  endDate?: string;
  expCode?: number;
  renew?: string;
  startDate?: string;
}

export interface ProductTmpReportsEntities {
  repCode?: number;
  stageId?: number;
  wfCode?: number;
}

export interface productsDocsDatasEntity {
  docId?: number;
  docType?: number;
  fileExtension?: string;
  requiredFlag?: string;
  stageIds?: number[];
}

export interface ProductsFundsEntities {
  defaultFund?: string;
  fsCode?: number;
}

export interface ProductsIssueSourceEntities {
  defaultValue?: string;
  sourceCode?: number;
}

export interface ProductsInsuranceCoEntities {
  coCode?: number;
  fromDate?: string;
  insRate?: number;
  insType?: string;
  toDate?: string;
}
