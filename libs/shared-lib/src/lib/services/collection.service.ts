import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CollectionService {
  baseUrl: string = 'collection';

  constructor(private http: HttpCall) {}

  getAllCollectionStates() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/lookup/states`
    );
  }

  getAllCollectionUsers() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/lookup/users`
    );
  }

  getCollectionUsersByState(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/usersByCriteria`,
      data
    );
  }

  createCollectionUserState(data: any): Observable<any> {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/users`,
      data
    );
  }

  uploadCollectuibFundingNumbers(data: any): Observable<any> {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/uploadFund`,
      data
    );
  }

  getCollectionDataByCatId(catId: string) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/lookup/admin/${catId}`
    );
  }

  getAllAssignedFunindData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/assignFund/getAll`,
      data
    );
  }

  deleteAssign(serviceId: number) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/assignFund/release`,
      {
        serviceId: serviceId,
        status: 1,
      }
    );
  }

  assignToLawyer(serviceId: number) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/assignFund/release`,
      {
        serviceId: serviceId,
        status: 2,
      }
    );
  }

  getActionLog(serviceId: string) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/actionLog/${serviceId}`
    );
  }

  reAssignFunding(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/assignFund/reAssign`,
      data
    );
  }

  getAllFollowFundingRequests() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/followFund`
    );
  }

  usersByCriteria(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/usersByCriteria`,
      data
    );
  }

  createActionLog(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/actionLog`,
      data
    );
  }

  // collection company screen
  getAllCollectionCompanies() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/company`
    );
  }

  getOneCollectionCompany(companyCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/company/${companyCode}`
    );
  }

  createCollectionCompany(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/company`,
      data
    );
  }

  updateCollectionCompany(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/company`,
      data
    );
  }
  // collection company screen

  // collection-assign-funding
  autoAssignFund() {
    return this.http.post(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/assignFund/autoAssign`,
      {}
    );
  }

}
