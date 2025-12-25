export interface FundTabs {
  enabledProperty?: string;
  stageId?: number;
  tabId?: string;
  visibleProperty?: string;
  wfCode?: number;
}
export interface FundButtons {
  btnId?: string;
  stageId?: number;
  visibleProperty?: string;
  wfCode?: number;
}

export interface FundTabsButtonModel {
  segmentationFlag?: string;
  buttons?: FundButtons[];
  visibleTabs?: FundTabs[];
  enabledTabs?: FundTabs[];
}

export enum ButtonRolesNames {
  SAVE = 'SAVE',
  APPROVED = 'APPROVED',
  REFUSED = 'REFUSED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  DELEGATE = 'DELEGATE',
  BLACKLIST = 'BLACKLIST',
  REPORTS = 'REPORTS',
  ISCORE = 'ISCORE',
  FRAUD = 'FRAUD',
  REFUSED_AMOUNT = 'REFUSED_AMOUNT',
  FREEZED = 'FREEZED',
}

export enum TabRolesNames {
  RT_LOAN = 'RT_LOAN',
  RT_CUST = 'RT_CUST',
  RT_ORG = 'RT_ORG',
  RT_COMPANY = 'RT_COMPANY',
  RT_INVOICE = 'RT_INVOICE',
  RT_COMMITION = 'RT_COMMITION',
  /** الزيارات الميدانية */
  RT_CUST_VISIT = 'RT_CUST_VISIT',
  RT_GRANT_VISIT = 'RT_GRANT_VISIT',
  RT_GPS = 'RT_GPS',
  /** الموافقة النهائية */
  RT_FINAL = 'RT_FINAL',
  RT_GROP_LENDING = 'RT_GROP_LENDING',
  /** الضمانات */
  RT_GRANTS = 'RT_GRANTS',
  /** الضامنين */
  RT_GUARANTORS = 'RT_GUARANTORS',
  /** الضمانات العينية */
  RT_GUARANTEES = 'RT_GUARANTEES',
  RT_GTRANTS = 'RT_GTRANTS',
  /** الشيكات المصرفية */
  RT_CHEQUE = 'RT_CHEQUE',
  /** المستندات */
  RT_DOCS = 'RT_DOCS',
  RT_CREDIT_LIMIT = 'RT_CREDIT_LIMIT',
  RT_SCORING = 'RT_SCORING',
  RT_I_SCORE = 'RT_I_SCORE',
  /** أسباب الرفض */
  RT_REJECTS = 'RT_REJECTS',
  /** المتابعة */
  RT_FOLLOW_UP = 'RT_FOLLOW_UP',
  OVERVIEW = 'OVERVIEW',
  RT_FOLLOW_UP_BOOKS = 'RT_FOLLOW_UP_BOOKS',
}
