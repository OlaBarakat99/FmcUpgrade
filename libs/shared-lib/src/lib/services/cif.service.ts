import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';

@Injectable({
  providedIn: 'root',
})
export class CifService {
  private baseUrl = 'cif/';
  constructor(private http: HttpCall) {}

  checkIdno(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}checkIdno`,
      {
        idNo,
      }
    );
  }

  getCustomerByIdno(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}customers/${idNo}`
    );
  }

  getCustomerNameById(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}customers/names/${idNo}`
    );
  }

  getOneCustomerNameById(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}customers/names`,
      { idNo: idNo }
    );
  }

  getOneCutName(custId:any){
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/getBrCustRequestReady?custId=${custId}`,
      { custId: custId }
    );
  }

  getCompanyByRegno(regno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}company`,
      { regNo: regno }
    );
  }
  updateCollectionAddress(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}CollectionAddress`,
      data
    );
  }
  getCollectionAddress(custId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}CollectionAddress/${custId}`
    );
  }

  getOneCompanyByRegno(regno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}company/names`,
      { regNo: regno }
    );
  }

  getOrganizationByIdno(custIdno: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}organizations/cust/${custIdno}`
    );
  }
}
