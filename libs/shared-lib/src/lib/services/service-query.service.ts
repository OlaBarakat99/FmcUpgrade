import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';

@Injectable({
  providedIn: 'root',
})
export class ServiceQueryService {
  constructor(private http: HttpCall) {}

  geteAllServiceQuery(queryData?: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/findService`,
      queryData ? { ...queryData } : {}
    );
  }
  geteAllGrantorsQuery(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/grantors`,
      { serviceId }
    );
  }

  getInstallmentData(serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/premiumsData`,
      { serviceId }
    );
  }

  // getDocumentData(serviceId: any) {
  //   return this.http.getAll<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `query/docs/service`,
  //     { serviceId }
  //   );
  // }
  getCustomerStateData(custNo: any, prodType: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/glCustomerStatement`,
      { custNo, prodType }
    );
  }

  // getPenaltyData(serviceId: any) {
  //   return this.http.getAll<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `query/penalty`,
  //     { serviceId }
  //   );
  // }
  getMicroFinancialStudy(custNo: any, serviceId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/service/microFinancialStudy`,
      { custNo, serviceId }
    );
  }
  getGrantors(status: number, serviceId: any) {
    let endpoint;
    if ([70, 80, 81, 71].includes(status)) {
      endpoint = 'query/service/writeOff/grantors';
    } else if ([50, 60, -1].includes(status)) {
      endpoint = 'query/service/closed/grantors';
    } else {
      endpoint = 'query/service/grantors';
    }
    return this.http.getAll<HttpResponseModel>(FusionServers.BASE_API_SERVER, endpoint, {
      serviceId,
    });
  }
  getPremiumsData(status: number, serviceId: any) {
    let endpoint;
    if ([70, 80, 81, 71].includes(status)) {
      endpoint = 'query/writeOff/premiumsData';
    } else if ([50, 60, -1].includes(status)) {
      endpoint = 'query/closed/premiumsData';
    } else {
      endpoint = 'query/premiumsData';
    }
    return this.http.getAll<HttpResponseModel>(FusionServers.BASE_API_SERVER, endpoint, {
      serviceId,
    });
  }
  getPenaltyData(status: number, serviceId: any) {
    let endpoint;
    if ([70, 80, 81, 71].includes(status)) {
      endpoint = 'query/writeOff/penalty';
    } else if ([50, 60, -1].includes(status)) {
      endpoint = 'query/closed/penalty';
    } else {
      endpoint = 'query/penalty';
    }
    return this.http.getAll<HttpResponseModel>(FusionServers.BASE_API_SERVER, endpoint, {
      serviceId,
    });
  }
  getDocumentData(status: number, serviceId: any) {
    let endpoint =
      status === 0 || status > 999 ? 'query/wfDocs/service' : 'query/docs/service';
    return this.http.getAll<HttpResponseModel>(FusionServers.BASE_API_SERVER, endpoint, {
      serviceId,
    });
  }
  getDocumentDataReview(status: number, serviceId: any) {
    let endpoint = 'offloading/docs/service';
    return this.http.getAll<HttpResponseModel>(FusionServers.BASE_API_SERVER, endpoint, {
      serviceId,
    });
  }
}
