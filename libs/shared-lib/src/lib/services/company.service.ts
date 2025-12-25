import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';

@Injectable({
  providedIn: 'root',
})
export class CompanyService {
  constructor(private http: HttpCall) {}
  // company screen
  getAllCompanies() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/company/all`
    );
  }

  deleteCompany(companyCode: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/company/${companyCode}`
    );
  }

  getOneCompany(companyCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/company?companyCode=${companyCode}`
    );
  }

  updateCompany(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/company`,
      data
    );
  }

  addCompany(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `cif/company`,
      data
    );
  }

  ///////////////////////PayOrderCommissions
  getCustomerId(custId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/requestCommission/getSrvByCustId/${custId}`
    );
  }

  createPayOrderCommissions(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/requestCommission/submit`,
      data
    );
  }
}
