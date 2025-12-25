import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';

export interface DeleteParams {
  custno: number;
  docId: number;
  docPath: string;
  docType: number;
  idNo: string;
  orgId: number;
  serviceId: number;
}

export interface DeleteGroupParams {
  custno: number;
  docId: number;
  docPath: string;
  docType: number;
  idNo: string;
  orgId: number;
  groupId: number;
}

@Injectable({
  providedIn: 'root',
})
export class FundingRequestService {
  private baseUrl = 'wf/';
  constructor(private http: HttpCall, private httpClient: HttpClient) {}

  /**
   * @description get all funds with all types
   * type can be persona , sme , ..etc
   */
  getAllFunds() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}action/inbox?action=PULL`
    );
  }
  findAllWorkFlowFreezedServices(data?: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/findWfFreezedServices`,
      {
        brcode: data.brCode,
        custIdno: data.custId,
        serviceId: data.serviceId,
      }
    );
  }
  findAllWorkFlowServices(data?: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/findWfServices`,
      {
        brcode: data.brCode,
        custIdno: data.custId,
        serviceId: data.serviceId,
      }
    );
  }

  getOneFundService(serviceId: any) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/getByServiceId/${serviceId}`
    );
  }

  /** 1- first step for personal request */
  checkPersonalRequest(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}micofin/checkRequest`,
      data
    );
  }

  /** 2- second step create the request */
  // createPersonalRequest(data: any) {
  //   return this.http.post<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `${this.baseUrl}micofin/saveRequest`,
  //     data
  //   );
  // }
  createPersonalRequest(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}micofin/request/save`,
      data
    );
  }

  checkSMERequest(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sme/checkRequest`,
      data
    );
  }

  createSMERequest(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sme/saveRequest`,
      data
    );
  }

  checkPowerRequest(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}power/checkRequest`,
      data
    );
  }

  createPowerFinalApprove(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}power/finalAmount`,
      data
    );
  }

  // ##################### //
  // << workflow button actions >>  //
  // ##################### //

  /** save current request */
  wfActionSave(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/save`,
      data
    );
  }
  wfActionInquiryIscore(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/inquiryIscore`,
      data
    );
  }
  getWfTemplate(data: any, wfCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/${wfCode}/template`,
      data
    );
  }
  getAuthority(stepId: any, wfCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/${wfCode}/step/${stepId}/authority`
    );
  }

  /** print template */
  wfActionPrintTemplate(loanType: string, prodType: number, seq: number) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/templates`,
      { loanType, prodType, seq }
    );
  }

  /** approve request */
  wfActionApprove(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/approve`,
      data
    );
  }

  /** refuse request */
  wfActionRefuse(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/refuse`,
      data
    );
  }

  /** refuse request */
  wfActionReject(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/reject`,
      data
    );
  }
  wfRefusedSteps(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/refusedSteps`,
      data
    );
  }
  wfActionFroad(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/fraud`,
      data
    );
  }
  wfActionRefuseAmount(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/refuseAmount`,
      data
    );
  }
  /** cancel request */
  wfActionCancel(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/cancel`,
      data
    );
  }

  wfActionFreezed(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/freezed`,
      data
    );
  }
  wfActionUnfreeze(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/unFreezed`,
      data
    );
  }
  /** block request */
  wfActionBlock(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/block`,
      data
    );
  }

  /** refuse request  == تحويل الطلب لمرحلة معينة*/
  wfActionDelegate(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/delegate`,
      data
    );
  }

  /// << workflow post >> ///

  createGrantors(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/grantors`,
      data
    );
  }

  updateGrantors(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/grantors`,
      data
    );
  }

  updateGrantorsVisit(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/micro/visits/grantors`,
      data
    );
  }
  /**   إضافة الضمانات العينية قرض شخصي */
  createGuarantees(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/guarantees`,
      data
    );
  }

  /**   إضافة الضمانات العينية قرض شركات */
  updateSmeBankCheck(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/sme/srvCheques`,
      data
    );
  }

  /**
   * تعديل الضمانات العينية
   * for sme and personal
   * */
  updateGuarantees(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/guarantees`,
      data
    );
  }

  /**get guarantee bank check part data for `SME` request */
  getSMEBankCheck(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sme/cheques`,
      { serviceId }
    );
  }

  /** الضمانات للعميل */
  getPersonalGuarantees(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}grantors/${serviceId}`
    );
  }
  getPersonalGuaranteesVisits(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}micro/visits/grantors?serviceId=${serviceId}`
    );
  }

  /** الضمانات العينية للعميل و الشركات */
  getSMEGuarantees(custno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}guarantees/${custno}`
    );
  }

  getWfStageDocs(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}documents/templates`,
      data
    );
  }

  /** ألزيارات الميدانية */
  updateVisits(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}visits/cust`,
      data
    );
  }

  updatePersonalVisits(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}micro/visits/cust`,
      data
    );
  }

  updateSMEVisits(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sme/visits/cust`,
      data
    );
  }

  getAllVisits(custno: any, serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}visits/cust`,
      {
        custno,
        serviceId,
      }
    );
  }

  getAllPersonalVisits(custno: any, serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}micro/visits/cust`,
      {
        custno,
        serviceId,
      }
    );
  }

  getAllSMEVisits(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sme/visits/cust`,
      {
        serviceId,
      }
    );
  }

  /**  أسباب الرفض */
  updateRejection(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}rejection`,
      data
    );
  }

  getRejectionData(ticketId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}rejection/${ticketId}`
    );
  }

  /** المتابعة
   * follow up for: SME & personal
   */
  updateFollowUp(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}additionalData`,
      data
    );
  }

  getFollowUpData(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}additionalData?serviceId=${serviceId}`
    );
  }
  ///////////////////////follow-up-group
  getGroupFollowUpData(groupId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}additionalData?groupId=${groupId}`
    );
  }
  ///////////////////////client-inquiry
  getClientInquiry(nationalID: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `iScore/iScoreInquery`,
      { nationalID: nationalID }
    );
  }
  ////////////////////////clientAcceptMesurments

  //premium calc screen
  getPremiumCalcNumber(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `PremiumCalc/calcPremium`,
      data
    );
  }

  showPremiumCalcTable(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `PremiumCalc/calcPremAmt`,
      data
    );
  }

  updateSmeFinalApprove(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sme/saveRequest`,
      data
    );
  }

  updatePersonalFinalApprove(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sme/saveRequest`,
      data
    );
  }
  //////////////
  getCusteaarleyId(custId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customers/${custId}`
    );
  }

  getCustNameById(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customers/names?idNo=${idNo}`
    );
  }
  getCustinsuranceFund(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `insuranceFund/bookingRequest?idNo=${idNo}`
    );
  }
  getCustomerInformation(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/getByCustIdNo?idno=${idNo}`
    );
  }

  getRefNo() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/RM_LOAN_OPR_TYPE`
    );
  }

  getServiceByCustId(custId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/getByCustIdNo`,
      { idno: custId }
    );
  }
  getCustmerCrBalance(custId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/gl/getCustmerCrBalance/${custId}`
    );
  }
  getAllCashBox(boxType: any, brCode: any, usrNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/glCashDef/getAllCashBoxById`,
      { boxType, brCode, usrNo }
    );
  }

  createEarlyPayment(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/receivePayment`,
      data
    );
  }

  ////////////////PremiumCollection
  getCollectedBy() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/getCashInProviders`
    );
  }

  createPremiumCollection(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/receivePayment`,
      data
    );
  }

  ////////////////PremiumCollectionFromFile
  createPremiumCollectionFromFile(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/receivePayment/fileUpload`,
      data
    );
  }

  fileUploadGetBadRequests() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/receivePayment/fileUploadGetBadRequests`
    );
  }
  ////////////////PremiumPostpone

  createPremiumPostpone(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/postpone`,
      data
    );
  }
  ////////////////reschedule

  createreschedule(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/reschedule`,
      data
    );
  }

  postFile(data: any): Observable<any> {
    return this.http.postZip<any>(
      FusionServers.BASE_API_SERVER,
      `downloadDocs/downloadZipServiceFiles`,
      data
    );
  }
  addFile(data: any): Observable<any> {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customers/uploadCustomersData`,
      data
    );
  }
  /////////////////////////////////FundingDisbursement
  findService(brCode?: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/findService`,
      { status: 10, brcode: brCode }
    );
  }

  getAdditionalData(date: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/additionalData`,
      date
    );
  }

  createFundingDisbursement(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/createDebits`,
      data
    );
  }

  createBranchFundingDisbursement(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/brCreateDebit`,
      data
    );
  }

  /////////////////////////////////Group Disbursement
  groupLendingFindService() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/groupLending/queryFund?status=10`
    );
  }

  createGroupFundingDisbursement(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/groupLending/createDebits`,
      data
    );
  }
  /////////////////////////////////Group Disbursement

  // attachment section
  uploadDocumentFiles(
    docId: number,
    fileContent: any,
    fileContentType: string,
    fileName: string,
    idno: string,
    notes: string,
    orgId: number,
    serviceId: number,
    ticketId?: number,
    uploadDate?: string
  ) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}documents`,
      {
        docId,
        fileContent,
        fileContentType,
        fileName,
        idno,
        notes,
        orgId,
        serviceId,
        ticketId,
        uploadDate,
      }
    );
  }

  uploadGroupDocumentFiles(
    docId: number,
    fileContent: any,
    fileContentType: string,
    fileName: string,
    idno: string,
    notes: string,
    orgId: number,
    groupId: number
  ) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}documents`,
      {
        docId,
        fileContent,
        fileContentType,
        fileName,
        idno,
        notes,
        orgId,
        groupId,
      }
    );
  }

  downloadDocumentFiles(path: string) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}documents`,
      { path }
    );
  }

  deleteDocumentFile(param: DeleteParams) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}documents/all`,
      { ...param }
    );
  }

  deleteGroupDocumentFile(param: DeleteGroupParams) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}documents/all`,
      { ...param }
    );
  }

  getPersonalStageDocument(serviceId: any, loanType: any, prodType: any, seq: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}micofin/documents/allDocs`,
      { serviceId: serviceId, loanType: loanType, prodType: prodType, seq: seq }
    );
  }

  getSmeStageDocument(serviceId: any, loanType: any, prodType: any, seq: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sme/documents/allDocs`,
      { serviceId: serviceId, loanType: loanType, prodType: prodType, seq: seq }
    );
  }

  getGroupLendingStageDocument(groupId: any, loanType: any, prodType: any, seq: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}groupLending/documents/allDocs`,
      { groupId: groupId, loanType: loanType, prodType: prodType, seq: seq }
    );
  }

  //Customer screen
  getAllCustomers(queryParam: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customers`,
      queryParam ? queryParam : {}
    );
  }

  getOneCustomer(idNo: any, isBasicData?: any) {
    if (isBasicData) {
      return this.http.getAll<HttpResponseModel>(
        FusionServers.BASE_API_SERVER,
        `cif/customersBasic/${idNo}`
      );
    } else {
      return this.http.getAll<HttpResponseModel>(
        FusionServers.BASE_API_SERVER,
        `cif/customers/${idNo}`
      );
    }
  }

  getOneCustomerBasicData(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customersBasic/${idNo}`
    );
  }

  updateCustomer(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customers`,
      data
    );
  }

  updateCustomerBasicData(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customersBasic`,
      data
    );
  }

  addCustomer(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customers`,
      data
    );
  }

  addCustomerBasicData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customersBasic`,
      data
    );
  }

  getCustomerDataByIdno(idNo: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/checkIdno?idNo=${idNo}`
    );
  }

  getCustomerLookups() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customers/lookups`
    );
  }
  //Customer screen

  ///////////////////cancel payment
  getCustomerReceivePayment(custId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/receivePayment/lastPayment/microLastPayment/${custId}`
    );
  }
  createCancelPayments(data: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/receivePayment`,
      data
    );
  }
  //////////////////////findCancelService
  findCancelService(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/findService`,
      data
    );
  }

  findCancelClosedService(rmType: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/cancelClosedServices?idNo=${rmType}`
    );
  }

  findCancelDeleteDebits(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/deleteDebits`,
      data
    );
  }

  getOverviewReport(filterObj: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `reports/reportsPerPage`,
      filterObj
    );
  }

  queryFindByServiceId(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/wf/serviceWfApprovals`,
      { serviceId: serviceId }
    );
  }
  queryFindByTicketUsers(ticketId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/ticketUsers`,
      { ticketId: ticketId }
    );
  }
  getTicketReviewer(ticketId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/changeTicketReviewer`,
      { ticketId: ticketId }
    );
  }
  changeTicketReviewer(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/changeTicketReviewer`,
      data
    );
  }
  queryApprovalsFindByServiceId(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/wf/approvals?serviceId=${serviceId}`
    );
  }

  moveToStep(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/delegate`,
      data
    );
  }

  // clearance closed funds
  addCustomerException(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `printing/clearanceBranch/addCustomerException`,
      data
    );
  }
  addByBranch(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `printing/clearanceBranch/addByBranch`,
      data
    );
  }
  getprintRequests() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `printing/clearanceBranch/printRequests`
    );
  }
  checkPrintRequests(obj: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `printing/clearanceBranch/printRequests`,
      obj
    );
  }

  getClosedByCustIdNo(idno: any) {
    return this.http.getOneCustom<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/closed/getByCustIdNo?idno=${idno}`
    );
  }
  // Group Lending

  getOneFundGroupService(groupId: any) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/groupLending/getFundData/${groupId}`
    );
  }

  getOneGroupService(groupId: any) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/groupLending/queryFund?groupId=${groupId}`
    );
  }

  getSmeServicData(serviceId: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/sme/service/findService`,
      { serviceId: serviceId }
    );
  }

  getGroupServicData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/findService`,
      data
    );
  }

  updateGroupRequest(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/groupLending/updateGroupFund`,
      data
    );
  }

  callUpdateGroupRequestProc(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/groupLending/callUpdateRequestProc`,
      data
    );
  }

  createGroupRequest(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/groupLending/createRequest`,
      data
    );
  }

  callCreateGroupRequestproc(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/groupLending/callCreateFundRequestProc`,
      data
    );
  }

  uploadPremiumsFile(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/uploadPremiums`,
      data
    );
  }

  //Merchants Screen
  getAllMerchants() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/getAll`
    );
  }

  getMerchantProjects() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/MERCHANT_PROJECTS`
    );
  }

  getOneMerchant(merchantCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/getById/${merchantCode}`
    );
  }

  updateMerchant(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/updateMerchant`,
      data
    );
  }

  addMerchant(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/createMerchant`,
      data
    );
  }

  getMerchantProjectsByCode(merchantCode: any, serviceId?: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/projectItems?merchantCode=${merchantCode}`
    );
  }

  getMerchantProjectsByCodeAndServiceId(merchantCode: any, serviceId?: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/projectItems?merchantCode=${merchantCode}&serviceId=${serviceId}`
    );
  }
  //Merchants Screen

  //Merchant Projects
  getAllMerchantProducts() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/items`
    );
  }

  getOneMerchantProduct(itemCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/items/${itemCode}`
    );
  }

  updateMerchantProducts(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/items`,
      data
    );
  }

  addMerchantProduct(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/items`,
      data
    );
  }
  //Merchant Projects

  //funding request from file screen
  createFundingRequestFromFile(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}inital/uploadNewRequest`,
      data
    );
  }

  uploadRetryFundingRequestFromFile() {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}inital/getBadRequests`,
      ''
    );
  }
  //funding request from file screen

  //clearance payment screen
  getOneClearancePayment(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/closedServices?idNo=${idNo}`
    );
  }

  saveClearancePayment(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/receiveClearance`,
      data
    );
  }
  //clearance payment screen
  //merge services
  mergeLoanServices(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `mergSrv/addSrvLoansMergEntity`,
      data
    );
  }
  //merge services

  //funding branch disbursement screen
  findServiceByCustomerNumber(custNo?: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/findService`,
      { status: 10, custIdno: custNo }
    );
  }

  getIssueData(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/additionalData?loanType=${data.loanType}&prodType=${data.prodType}`
    );
  }

  reCalcService(serviceId: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/createDebits/reCalcService/${serviceId}`,
      null
    );
  }
  //funding branch disbursement screen

  //disbursement payments screen
  getAllServiceQuery() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/services/query`
    );
  }

  getAllServiceQueryByCustId(custId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/services/queryById?custId=${custId}`
    );
  }

  getAllServiceQueryByCustIdAndServiceId(custId: any, serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/services/queryById?custId=${custId}&serviceId=${serviceId}`
    );
  }

  //segments specific to personal funding

  getAllPersonalServiceQuery() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/micro/services/query`
    );
  }

  getSegementPersonalDataByServiceId(serviceId: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/micro/segments/${serviceId}`
    );
  }

  updatePersonalSegment(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/micro/segments`,
      data
    );
  }

  //segments specific to personal funding

  getSegementDataByServiceId(serviceId: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/micro/segments/${serviceId}`
    );
  }

  releasedSegment(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/micro/releasedSegment`,
      data
    );
  }

  updateSegment(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `fundSegments/segments`,
      data
    );
  }
  //disbursement payments screen

  //isnurance screens
  addBookingInsurance(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `insuranceFund/booking`,
      data
    );
  }

  getAllExpensesNotApprovedByBrCode(brCode?: number) {
    if (brCode) {
      return this.http.getAll<HttpResponseModel>(
        FusionServers.BASE_API_SERVER,
        `insuranceFund/cancelBooking?oprBrCode=${brCode}`
      );
    } else {
      return this.http.getAll<HttpResponseModel>(
        FusionServers.BASE_API_SERVER,
        `insuranceFund/cancelBooking`
      );
    }
  }

  cancelInsuranceBooking(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `insuranceFund/cancelBooking`,
      data
    );
  }

  getInsurancePerService(custNo: number, serviceId: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/getInsurancePerService?custno=${custNo}&serviceId=${serviceId}`
    );
  }
  //isnurance screens

  // fund-track screen

  resetFund(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/resetTicket`,
      data
    );
  }
  changeLoUser(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/action/changeTicketUser`,
      data
    );
  }
  // ------------------------ //

  tanmRequestCheck(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/tanm/requestCheck`,
      data
    );
  }
}
