import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class FinancialPoliciesService {
  static treeMenuData: any = null;

  constructor(private http: HttpCall) {}

  //interests
  getAllInterests() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/yield-pricing/interest`
    );
  }

  getOneInterest(intCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/yield-pricing/interest/${intCode}`
    );
  }

  updateInterest(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/yield-pricing/interest`,
      data
    );
  }

  addInterest(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/yield-pricing/interest`,
      data
    );
  }

  deleteInterest(intCode: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/yield-pricing/interest?intCode=${intCode}`
    );
  }
  //interests

  //expenses
  getAllExpenses() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/expenses`
    );
  }

  deleteExpenses(expCode: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/expenses/${expCode}`
    );
  }

  getOneExpense(expCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/expenses/${expCode}`
    );
  }

  updateExpense(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/expenses`,
      data
    );
  }

  addExpense(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/expenses`,
      data
    );
  }

  getExpenseStep(id: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/${id}`
    );
  }

  getExpensesGlNumber() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/gl`
    );
  }

  getExpensesSubGl(glno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/glSub/subNameById/${glno}/{subGl}`
    );
  }

  getAmountType() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/EXPENSES_AMT_TYPE`
    );
  }
  //expenses

  /////////////////////insurance-companies

  getAllInsuranceCompanies() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/insurance-companies`
    );
  }

  getAllProductAuditor() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/reviewUsersProductsSetup`
    );
  }
  getAllInsuranceCompaniesList() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/insuranceCoList`
    );
  }
  deleteInsuranceCompanies(insuranceComp: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/insurance-companies/${insuranceComp}`
    );
  }

  getOneInsuranceCompanies(insuranceComp: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/insurance-companies/${insuranceComp}`
    );
  }

  createInsuranceCompanies(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/insurance-companies`,
      data
    );
  }

  updateInsuranceCompanies(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/insurance-companies`,
      data
    );
  }

  ////////////////funding-sources

  getAllFundingSources() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/funding-sources`
    );
  }

  deleteFundingSources(fundingsources: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/funding-sources/${fundingsources}`
    );
  }

  getOneFundingSources(fundingsources: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/funding-sources/${fundingsources}`
    );
  }

  createFundingSources(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/funding-sources`,
      data
    );
  }
  updateFundingSources(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/funding-sources`,
      data
    );
  }

  //organization
  getAllOrganizations(queryParam: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/organizations`,
      queryParam ? queryParam : {}
    );
  }

  getOneOrg(orgId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/organizations/${orgId}`
    );
  }

  getCustomerFullName(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/customers/names?idNo=${idNo}`
    );
  }

  deleteOrg(orgId: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/organizations/${orgId}`
    );
  }

  addOrg(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/organizations`,
      data
    );
  }

  updateOrg(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/organizations`,
      data
    );
  }
  //organization

  //////////////////documents
  getAllDocuments() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/documents`
    );
  }
  deleteDocuments(documents: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/documents/${documents}`
    );
  }

  getOneDocuments(documents: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/documents/${documents}`
    );
  }

  updateDocuments(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/documents`,
      data
    );
  }

  addDocuments(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/documents`,
      data
    );
  }

  //issue source
  getApiSetupData() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/data`
    );
  }
  getOneApiSetupData(providerCode: any) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/data/`,
      providerCode
    );
  }
  getOneApiSetupCredentials(providerCode: any) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/credentials/`,
      providerCode
    );
  }
  getOneApiSetupBlockedBranches(providerCode: any) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/blockedBranches/`,
      providerCode
    );
  }
  updateApiSetupData(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/data`,
      data
    );
  }
  saveApiSetupData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/data`,
      data
    );
  }
  updateblockedBranches(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/blockedBranches`,
      data
    );
  }
  updateCredentials(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/credentials  `,
      data
    );
  }

  getAllIssueSource() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `api-setup/getCashOutProviders`
    );
  }

  getOneIssueSource(codeId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/issueSource/${codeId}`
    );
  }

  updateIssueSource(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/issueSource`,
      data
    );
  }

  deleteIssueSource(codeId: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/issueSource/${codeId}`
    );
  }

  getAllProducts() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/getAllProducts`
    );
  }
  getReviewRoles() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/reviewRoles`
    );
  }
  getReviewRolesProductsSetup(loanType: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/reviewRolesProductsSetup/${loanType}`
    );
  }
  editReviewRolesProductsSetup(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/reviewRolesProductsSetup`,
      data
    );
  }

  getReviewUsersProductsById(userId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/reviewUsersProductsSetup/${userId}`
    );
  }

  updateReviewUsersProducts(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/reviewUsersProductsSetup`,
      data
    );
  }

  //issue source

  //promotions
  getAllPromotions() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/setup`
    );
  }

  getOneSetupPromotion(codeId: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/setup/${codeId}`
    );
  }

  updateSetupPromotions(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/setup`,
      data
    );
  }

  addSetupPromotions(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/setup`,
      data
    );
  }

  getOneApplyConditionScopePromotions(codeId: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/setupScope/${codeId}`
    );
  }

  updateApplyConditionScopePromotions(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/setupScope`,
      data
    );
  }

  // getOneProductPromotion(codeId: number) {
  //   return this.http.getAll<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupProducts/${codeId}`
  //   );
  // }

  // updateProductPromotions(data: any) {
  //   return this.http.update<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupProducts`,
  //     data
  //   );
  // }

  // addProductPromotions(data: any) {
  //   return this.http.post<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupProducts`,
  //     data
  //   );
  // }

  // getOneCifPromotion(codeId: number) {
  //   return this.http.getAll<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupCif/${codeId}`
  //   );
  // }

  // updateCifPromotions(data: any) {
  //   return this.http.update<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupCif`,
  //     data
  //   );
  // }

  // addCifPromotions(data: any) {
  //   return this.http.post<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupCif`,
  //     data
  //   );
  // }

  // getOneRegionPromotion(codeId: number) {
  //   return this.http.getAll<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupRegion/${codeId}`
  //   );
  // }

  // updateRegionPromotions(data: any) {
  //   return this.http.update<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupRegion`,
  //     data
  //   );
  // }

  // addRegionPromotions(data: any) {
  //   return this.http.post<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `promotions/micro/setupRegion`,
  //     data
  //   );
  // }

  //promotions

  //credit scoring
  getCriteriaSetup(riskCat: number, loanType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `scoring/criteriaSetup?riskCat=${riskCat}&loanType=${loanType}`
    );
  }

  getAllScoringTabs() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/SCORING_TABS`
    );
  }

  getAllScoringFields(tabId: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `scoring/fields/${tabId}`
    );
  }

  getAllScoringFiledsListData(filedId: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `scoring/fields/listData/${filedId}`
    );
  }

  updateCreditScrotingData(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `scoring/criteriaSetup`,
      data
    );
  }
  //credit scoring

  //promotion customers screen
  getAllPromotionCustomers() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/customerIds`
    );
  }

  deletePromotionCustomers(promCodeId: number) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/customerIds/${promCodeId}`
    );
  }

  updatePromotionCustomers(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `promotions/micro/customerIds`,
      data
    );
  }
  //promotion customers screen

  //funding insurance item
  getAllFundingInsuranceProducts() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `insuranceFund/products`
    );
  }

  getActiveFundingInsuranceProducts() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `insuranceFund/productsList`
    );
  }

  getOneFundingInsuranceProduct(insCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `insuranceFund/products/${insCode}`
    );
  }

  updateFundingInsuranceProducts(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `insuranceFund/products`,
      data
    );
  }

  addFundingInsuranceProducts(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `insuranceFund/products`,
      data
    );
  }

  getAllGlKindZero() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/gl?glKind=0`
    );
  }
  //funding insurance item
}
