import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from './http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class ReportsService {
  private baseUrl = 'reports';

  constructor(private http: HttpCall) {}

  getAllAdminCode(adminCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/parentLogo/${adminCode}`
    );
  }

  getAllReports(adminCode: any, reportCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/report?logoCode=${reportCode}&roleId=${adminCode}`
    );
  }

  getAllParameters(reportCode: any, data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/parameters/${reportCode}`,
      data
    );
  }

  printReports(reportCode: number, data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/print?reportCode=${reportCode}`,
      data
    );
  }

  printWithCustomTemplate(reportCode: number, data: any) {
    let body = {
      pBrCode: 0,
      pFromDate: data[0].value,
      pParam1: 'string',
      pParam2: 'string',
      pParam3: 'string',
      pParam4: 'string',
      pReportId: 0,
      pUserNo: 0,
      repCode: reportCode,
    };
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/printWithCustomTemplate`,
      body
    );
  }
}
