import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private baseUrl = 'product-setup/products';
  constructor(private http: HttpCall) {}

  getAllProducts() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/getAllProducts`
    );
  }
  getAllLoanProducts() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/allLoanProducts`
    );
  }

  getAllProductsByType(type: 1 | 2 | 3 | 4) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/products/${type}`
    );
  }

  getProductsBranches(prodType: number, loanType: number) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productBranches`,
      '',
      { prodType: prodType, loanType: loanType }
    );
  }

  getAllPayPeriority() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productPayPeriorty`
    );
  }

  getOneProduct(prodType: number, loanType: number) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/getProductById`,
      '',
      { prodType: prodType, loanType: loanType }
    );
  }

  getPaymentPeriorty(prodType: number, loanType: number) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productPayPeriorty/getById`,
      '',
      { prodType: prodType, loanType: loanType }
    );
  }

  copyProduct(loanType: number, prodType: number) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/copyProduct`,
      {},
      { loanType: loanType, prodType: prodType }
    );
  }

  deleteProduct(loanType: number, prodType: number) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/`,
      {},
      { loanType: loanType, prodType: prodType }
    );
  }

  createProduct(data: unknown) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}`,
      data
    );
  }

  updateProduct(data: unknown) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products`,
      data
    );
  }

  /** save slides or layers */
  createProductLayers(data: unknown) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/layers`,
      data
    );
  }

  /** create slides or layers */
  addProductLayers(data: unknown) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/layers`,
      data
    );
  }

  /** update slides or layers */
  updateProductLayers(data: unknown) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/layers`,
      data
    );
  }

  updatePenalty(data: unknown) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/penalties`,
      data
    );
  }

  updateSlideData() {}

  copySlideData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/copyProductLayer?layerCode=${data.layerCode}&loanType=${data.loanType}&prodType=${data.prodType}`,
      null
    );
  }

  updateGlFinance(data: unknown) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productGls`,
      data
    );
  }

  /** get risk lookup */
  getAllRisk() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/yield-pricing/interest`
    );
  }

  updateProductPayPeriorty(data: unknown) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productPayPeriorty`,
      data
    );
  }

  createAdditionalInfo(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/additionalData`,
      data
    );
  }

  updateAdditionalInfo(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/additionalData`,
      data
    );
  }

  createBranchRoles(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productBranches`,
      data
    );
  }

  updateBranchRoles(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productBranches`,
      data
    );
  }

  updateRenewTerms(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productRenewal`,
      data
    );
  }

  getExpenses() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/expenses`
    );
  }

  getAllAdditionlData(loanType: any, prodType: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `wf/additionalData/lookups`,
      {
        loanType,
        prodType,
      }
    );
  }

  updateProductRoles(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productBranches`,
      data
    );
  }

  deleteProductRoleUser(brCode: any, loanType: any, prodType: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/productBranches`,
      {},
      {
        brCode,
        loanType,
        prodType,
      }
    );

    
  }
      assignAllBranches(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/assignAllBranches`,
      data
    );
  }
    unassignAllBranches(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/unAssignAllBranches`,
      data
    );
  }
}
