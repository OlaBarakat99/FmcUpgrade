import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from './http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class FinanceService {
  baseUrl: string = 'finance';
  constructor(private http: HttpCall) {}

  getAllFinancialChart() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl`
    );
  }
  getNarrativeByCatId(catId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/${catId}`
    );
  }
  getAllTransactions() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/accountEntry/getTransactions`
    );
  }

  reverseTransactions(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/accountEntry/reverseTransactions`,
      data
    );
  }

  getAllRev() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `revenue?activeFlag=Y`
    );
  }
  getAllRevList() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `revenue/revList`
    );
  }
  getAllglType41() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl?glKind=0&glType=41`
    );
  }
  getAllglType11() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl?glKind=7&glType=11`
    );
  }
  getAllglType21() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl?glKind=1&glType=21`
    );
  }

  getAllglType021() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl?glKind=0&glType=21`
    );
  }

  getAllExpensesFinancialChart() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl?glType=51`
    );
  }
  getAllRevFinancialChart() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl?glType=41`
    );
  }
  getOneFinancialChart(glno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl/${glno}`
    );
  }
  getOneFinancialglSub(glno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glSub/subNameByGl/${glno}`
    );
  }
  getGlSubBranchs(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl/glSub/glSubBranchs`,
      data
    );
  }
  updateGlSubBranchs(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl/glSub/glSubBranchs`,
      data
    );
  }
  deleteGlSubBranchs(glno: any, subglno: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl/glSub/glSubBranchs?glNo=${glno}&subgl=${subglno}`
    );
  }
  createFinancialChart(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl`,
      data
    );
  }

  editFinancialChart(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl`,
      data
    );
  }

  deleteFinancialChart(glNo: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl/deleteGlChart`,
      {},
      { glNo: glNo }
    );
  }

  getGlType(glno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl/glRange/${glno}`
    );
  }

  getAllBoxSafe(brcode: any, userNo: any, type = 'I') {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBoxTrans/cashBoxTrans`,
      {
        brCode: brcode,
        toUsrNo: userNo,
        transType: type,
      }
    );
  }

  createSafeOpenClose(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBoxTrans/cashBoxTrans`,
      data
    );
  }

  getUserBoxSafe(boxType: any, brcode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/getAllCashBoxById`,
      { boxType: boxType, brCode: brcode }
    );
  }

  getCostAllocatedBranches(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/accountEntry/costAllocatedBranches`,
      data
    );
  }

  costAllocatedBranchesTrans(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/accountEntry/costAllocatedBranchesTrans`,
      data
    );
  }

  getAllCashBoxByBoxType(boxType?: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/getAllCashBox`,
      boxType ? { boxType: boxType } : {}
    );
  }
  getBoxBalance(boxType: any, brcode: any, usrno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/getAllCashBoxById`,
      { boxType: boxType, brCode: brcode, usrNo: usrno }
    );
  }

  getAllBoxUsers(brcode?: any, usrNo?: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/getAllCashBoxById`,
      usrNo ? { brCode: brcode, usrNo } : { brCode: brcode }
    );
  }

  getAllBoxUsersByUserNumber(usrNo?: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/getAllCashBoxById?usrNo=${usrNo}`
    );
  }

  /// transfear between branches

  /** used to get all data */
  inqueryBranchTrans(transferUsrNo: any, transType: any, brCode?: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBrTrans/inquiryGlBrTrans`,
      brCode ? { transType: transType, receivedBrCode: brCode } : { transType: transType }
    );
  }

  inquiryHqtrans() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBrTrans/inquiryHqtrans`
    );
  }
  inquiryHqtransByPageID(pageID: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBrTrans/inquiryHqtrans?pageId=${pageID}`
    );
  }
  /** create trans between branch */
  createTransfeatBetweenBranch(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBrTrans/insertGlBrTrans`,
      data
    );
  }
  insertHqTransToBrs(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBrTrans/insertHqTransToBrs`,
      data
    );
  }

  /** cancel trans between branch */
  cancelTransfeatBetweenBranch(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBrTrans/insertGlBrTrans`,
      data
    );
  }
  reviewHqtrans(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glBrTrans/reviewHqtrans`,
      data
    );
  }

  ////////////////

  getGlSubById(brCode: any, subgl: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glSub/glSubByIds`,
      { brCode: brCode, glKind: 3, subgl: subgl }
    );
  }

  getGlBoxesTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/BOX_TYPE`
    );
  }

  getGlNumber() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/general-ledgers/cash-def`
    );
  }

  getSubGlNumber(glNo: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glSub/subNameByGl/${glNo}`
    );
  }

  getGlNumberList() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/gl`
    );
  }

  /////////////////////////////////////////

  getAllCurrency() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/currency`
    );
  }

  deleteCurrency(bankCode: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/currency/${bankCode}`
    );
  }

  getOneCurrency(bankCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/currency/${bankCode}`
    );
  }

  createCurrency(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/currency`,
      data
    );
  }

  updateCurrency(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/currency`,
      data
    );
  }

  ////////////////////////// GlCash

  getAllGlCashwithmcCode() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/getAllCashBox`
    );
  }

  getoneGlCash(payload: any, boxType: any) {
    const request = boxType ? { ...payload, boxType } : { ...payload };
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/getAllCashBox`,
      request
    );
  }

  deleteGlCash(user: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/deleteCashBox`,
      {
        usrNo: user.usrNo,
        brCode: user.brCode,
        boxType: user.boxType,
      }
    );
  }

  getOneGlCash(bankCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/getAllCashBoxById`,
      { usrNo: bankCode }
    );
  }

  createGlCash(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/addCashBox`,
      data
    );
  }
  tellerChangeBranch(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/tellerChangeBranch`,
      data
    );
  }
  updateTellersRoles(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/updateTellersRoles`,
      data
    );
  }

  updateGlCash(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/glCashDef/addCashBox`,
      data
    );
  }
}
