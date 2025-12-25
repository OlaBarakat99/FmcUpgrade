import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { lastValueFrom } from 'rxjs';
import { HttpCall } from './http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class ApplicationLookupsService {
  static treeMenuData: any = null;
  private baseUrl = 'adminController/';
  constructor(private http: HttpCall) {}

  getAllRegions() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/region`
    );
  }
  getBranchRoles(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}branch/updateBranchRoles`,
      data
    );
  }
  updateBranchRoles(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}branch/updateBranchRoles`,
      data
    );
  }
  getAllBranches() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/branch/getLovBranch`
    );
  }
  getloUserListBybrcode(brCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/loUserList?brcode=${brCode}`
    );
  }
  getCompanyCategory() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData/byCatId/COMPANY_CATEGORY`
    );
  }
  getAllCountry(regionCode?: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/country`,
      { regionId: regionCode }
    );
  }
  getAllState(regionCode?: number, countryCode?: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/state`,
      { countryId: countryCode }
    );
  }

  getAllCity(regionCode: number, countryCode: number, stateCode?: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/city`,
      { regionId: regionCode, countryId: countryCode, stateId: stateCode }
    );
  }
  getAllVillage(regionId: number, countryId: number, stateId: number, cityId: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/village`,
      { regionId, countryId, stateId, cityId }
    );
  }

  getOneVillage(seqId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/village/${seqId}`
    );
  }

  getPlaceType() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData/byCatId/CIF_ORG_PLACE_TYPE`
    );
  }

  getPlaceOwnership() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData/byCatId/CIF_ORG_PLACE_OWNERSHIP`
    );
  }

  createVillage(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/village`,
      data
    );
  }

  updateVillage(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/village`,
      data
    );
  }

  deleteVillage(seq: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}address/village/${seq}`
    );
  }

  /** return side menu tree based on user role */
  getTreeOfPages(roleId: string) {
    return lastValueFrom(
      this.http.getAll<HttpResponseModel>(
        FusionServers.BASE_API_SERVER,
        `lookups/users/treeOfpages`,
        { roleId: roleId }
      )
    );
  }

  // branch api

  getAllbranches() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}branch/getAllBranches?size=1000000`
    );
  }

  getOnebranches(brcode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}branch/${brcode}`
    );
  }

  addBranch(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}branch`,
      data
    );
  }

  updateBranch(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}branch`,
      data
    );
  }

  deleteBranch(brcode: number) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}branch/${brcode}`,
      {}
    );
  }

  copyBranchData(brcode: number) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}branch/copyBranch/${brcode}`,
      {}
    );
  }

  // economy sector //

  getAllEconomySector() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economic`
    );
  }

  getAllEconomySectorLevel2WithParam(econCode1: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economy2?codeId1=${econCode1}`
    );
  }

  getAllEconomySectorLevel3WithParam(econCode1: any, econCode2: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economy3?codeId1=${econCode1}&codeId2=${econCode2}`
    );
  }

  getAllEconomySectorLevel2(filter?: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economy2`,
      filter ? { ...filter } : {}
    );
  }

  getAllEconomySectorLevel3() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economy3`
    );
  }

  getOneEconomy(id: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/${id}`
    );
  }

  addEconomyAnalytic(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economy2`,
      data
    );
  }

  addEconomySubsidiary(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economy3`,
      data
    );
  }

  editEconomyAnalytic(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economy2`,
      data
    );
  }

  editEconomySubsidiary(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}economy/economy3`,
      data
    );
  }

  // setting apis

  getAllSetting() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sysUserParameters`
    );
  }

  getFundStatus() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/SRV_STATUS`
    );
  }

  updateSettingValues(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}sysUserParameters`,
      data
    );
  }

  ///// << get product types >> /////

  getAllProduct() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/products`
    );
  }
  getAllProductByUser() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/products/1`
    );
  }

  getAllLoanTypeByProduct(prodId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/productsTypes/${prodId}`
    );
  }

  getAllProductTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/productsTypes`
    );
  }

  getAllPoductTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/PRODUCT_TYPE`
    );
  }
  getAllJobCodes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/CIF_JOB_CODE`
    );
  }
  getDomainSystemAllEntry() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/ENTRY_METHOD`
    );
  }
  getClearanceType() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/CLEARANCE_TYPE`
    );
  }

  getDomainSystemLoanStatus() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/NEW`
    );
  }

  getDomainSystemBranchRisk() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/OPEND`
    );
  }

  getDomainSystemInterestCalculationTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/INTEREST_CALC_TYPE`
    );
  }

  getDomainSystemInterestVariable() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/INT_VARIABLE`
    );
  }

  getInstallmentPeriod() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/PERIOD`
    );
  }

  getRM_TYPE() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/RM_TYPE`
    );
  }
  getDomainSystemBranchReason() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData/byCatId/RISK_REASON`
    );
  }

  getDomainSystemExpensesType() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/EXPENSES_TYPE`
    );
  }

  getDomainSystemCustomerInsuranceType() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/INSURANCE_CUST_TYPE`
    );
  }

  getDomainSystemCollectType() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/EXPENSES_COLLECT_TYPE`
    );
  }

  getDomainSystemCollectTypeCIF() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/EXPENSES_COLLECT_TYPE_CIF`
    );
  }

  getGenders() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/CIF_GENDER`
    );
  }
  getProdCategory() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/PROD_CATEGORY`
    );
  }

  getInstallmentAvailableDays() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/DAYS`
    );
  }

  getDestributeOfBenifited() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/GRACE_PERIOD_TYPE`
    );
  }

  getPaymentDirectUpdate() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/AUTOPAY_TYPE`
    );
  }

  getAllDebts() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/DEBIT`
    );
  }

  getPenaltyCalcTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/CALC_DAYS_TYPE`
    );
  }

  getPenaltyCalcMethod() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/PENALTY_CALC_METHOD`
    );
  }

  getInstallmentPenalty() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/PENALTY_MAX_CALC`
    );
  }

  getCollectionReviewFlag() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/COLLECTION_REVIEW_FLAG`
    );
  }

  getWorkProcedure() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/WF_NAME`
    );
  }

  getFundingSource() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/funding-sources`
    );
  }

  getExchangeSource() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/ISSUE_SOURCE`
    );
  }

  getInsuranceCompanies() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/insuranceCoList`
    );
  }

  getInsuranceType() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/INSURANCE_TYPE`
    );
  }
  getIscoreStatus() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/ISCORE_STATUS`
    );
  }
  getAllBasicData() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData/getAllCategory`
    );
  }

  deleteBasicData(data: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData`,
      data
    );
  }

  getOneBasicData(catId: string) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData/byCatId/${catId}`
    );
  }

  createBasicData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData`,
      data
    );
  }

  updateBasicData(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData`,
      data
    );
  }

  getDomainSystemRoles() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData/byCatId/ROLES`
    );
  }

  getOneRoles(codeId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}roles/adminDomainsPageByCode?codeId=${codeId}`
    );
  }
  getPagesFunctions(pageId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}roles/pagesFunctions?pageId=${pageId}`
    );
  }

  deleteRole(codeId: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}roles/adminDomainsPage`,
      codeId
    );
  }

  copyRoles(roleId: string) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}roles/copyRole`,
      { roleId: roleId }
    );
  }

  getAllPagesLookup() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}roles/pages`
    );
  }

  getAllReportsLookup() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}roles/reports`
    );
  }

  updateRole(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}roles/adminRoles`,
      data
    );
  }

  createRole(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}roles/adminRoles`,
      data
    );
  }

  getGlKind() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/GLKIND`
    );
  }
  getAllOperTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/APIS_OPERATIONS_TYPE`
    );
  }

  getAllGlNumber() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/gl`
    );
  }

  getSubGlNumber(glNo: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/glSub/subNameByGl/${glNo}`
    );
  }

  getGrantors() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/GRANTEES_CODE`
    );
  }
  getVisitStatus() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/WF_VISIT_STATUS`
    );
  }

  getGrantorRelation() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/CUST_RELATION_TYPE`
    );
  }

  getGrantorSeq() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/SEQ`
    );
  }

  getAllCurrency() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/currency`
    );
  }

  /**
   * @description used to get all trans type value can be
   * bank/ broker account
   */
  getAllTransfearType() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/BR_TRANS_TYPE`
    );
  }

  //users url's
  getEmployeStatus() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/EMP_STATUS`
    );
  }

  getEmployeUserBlock() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/BLOCKED`
    );
  }

  getYesOrNoLookup() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/YN`
    );
  }

  getAllUsers() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}users/allAdminUser?size=1000000`
    );
  }

  getSearchedUser(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}users/allAdminUser`,
      data
    );
  }

  deleteUser(usrno: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}users/${usrno}`
    );
  }

  copyUser(usrno: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}users/copyUserProc`,
      {},
      { userNo: usrno }
    );
  }

  getOneUser(userno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}users/${userno}`
    );
  }

  createUser(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}users`,
      data
    );
  }

  updateUser(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}users`,
      data
    );
  }
  //users url's

  //Banks url's
  getAllBanks() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/BANK`
    );
  }

  getAllDocuments() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/DOC_TYPE`
    );
  }

  getDocumentsSubtype(docType: unknown) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/documents/${docType}`
    );
  }

  getAllDocumentsSubtype() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/documents`
    );
  }

  getAllWorkflowStage() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/WF_STAGE`
    );
  }

  getAllReviewStageById(wfCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/wf/wfAllSatges/${wfCode}`
    );
  }

  getAllStageRoles() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/roles/reports`
    );
  }

  getAllUserByBranchCode(brcode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/users/getLovUserByBrcode`,
      { brCode: brcode }
    );
  }

  getAllUserByRoleId(role: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/users/getLovUserByRoles?roleId=${role}`,
    );
  }

  reviewRolesProductsSetup(loanType:any, roleId:any){
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/reviewRolesProductsSetup/?loanType=${loanType}&roleId=${roleId}`,
    );
  }

  getLovUserByTitleBrcode(brCode: any, jobCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/users/getManagersUsers`,
      { brCode: brCode, jobCode: jobCode }
    );
  }

  //Banks url's

  // tree details
  setTreeMenudata(data: any) {
    ApplicationLookupsService.treeMenuData = data;
  }

  get getTreeMenuData() {
    const treepromise = new Promise<any>((res, rej) => {
      res(ApplicationLookupsService.treeMenuData);
    });
    return treepromise;
  }

  getReputationLevels() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/LEVELES`
    );
  }

  getRefuseReasons() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/WF_ITEMS_REJECTED`
    );
  }
  getRefuseStatus() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/WF_REJECT_STATUS`
    );
  }
  getProductsDocs(payload: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/productsDocs`,
      payload
    );
  }
  getRatingtransperance() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/REVIEW_STATUS`
    );
  }

  getAllWorkRisk() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/RISK`
    );
  }

  getAllPermissions() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}domainsUserData/byCatId/ROLES`
    );
  }

  getWithdrawScope() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/WF_REV_REG`
    );
  }

  getWorkflowTabsPersonal() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/WF_TABS_MICRO`
    );
  }
  getWorkflowTabsGroup() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/WF_TABS_GROUP`
    );
  }
  getWorkflowTabsSME() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/WF_TABS_SME`
    );
  }
  getOffloadingTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/OFFLOADING_TYPE`
    );
  }

  getAllMerchantsData(brCode?: number, loanType?: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `merchants/names?brCode=${brCode}&loanType=${loanType}`
    );
  }

  getAllIscoreQueryTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/ISCORE_QUERY_TYPE`
    );
  }

  getAllSubstituteEmployees() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/users/substituteUser`
    );
  }

  getAllCustomerStatus() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/CUST_STATUS`
    );
  }

  getOneSubstituteEmployee(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/users/substituteUserById?brCode=${data.brCode}&usrNo=${data.usrNo}`
    );
  }

  deleteSubstituteEmployee(data: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/users/substituteUser?brCode=${data.brCode}&usrNo=${data.usrNo}`
    );
  }

  createSubstituteEmployee(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/users/substituteUser`,
      data
    );
  }

  getActiveStatus() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/ACTIVE`
    );
  }
}
