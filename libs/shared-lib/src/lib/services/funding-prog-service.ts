import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FundingProgService {
  constructor(private http: HttpCall) {}

  cancelClosedServicesById(idNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `query/cancelClosedServices?idNo=${idNo}`
    );
  }
  saveCancelClosingFund(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `service/cancelClosingFund`,
      data
    );
  }
}
