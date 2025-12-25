import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';

@Injectable({
  providedIn: 'root',
})
export class BranchesRequestsService {
  private baseUrl = 'brm';

  constructor(private http: HttpCall) {}

  queryRM() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/queryRM`
    );
  }

  getCreateRevqueryRM() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/revExp/queryRevExpRM`
    );
  }

  saveRevExpRM(data:any){
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/revExp/saveRevExpRM`,
      data
    );
  }

 

  reviewRevExpRM(){
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/revExp/reviewRevExpRM`
    );
  }
  postReviewRevExpRM(data:any){
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/revExp/reviewRevExpRM`,
      data
    );
  }



  getOneRm(custId:any, rmCode:any){
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/queryRM?custId=${custId}&rmCode=${rmCode}`
    );
  }

  getByCustIdNo(custId: any) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/getByCustIdNo?idno=${custId}`
    );
  }

  getAllBooksTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/BOOK_TYPE`
    );
  }

  getAllBooksAssignTo() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/BOOK_ASSIGN_TO`
    );
  }

  booksDefine(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}define`,
      data
    );
  }

  saveFundRm(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/saved`,
      data
    );
  }
  confirmFundRm(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/wf/approve`,
      data
    );
  }
  rejectFundRm(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/wf/reject`,
      data
    );
  }
  downloadDocumentFiles(seq: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/docsDownload/${seq}`
    );
  }

  getQueryInsuranceRM(custId:any){
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/fundRm/queryInsuranceRM?custId=${custId}`
    );
  }
}
