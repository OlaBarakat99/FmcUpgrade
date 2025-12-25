import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';

@Injectable({
  providedIn: 'root',
})
export class IncentiveService {
  constructor(private http: HttpCall) { }

  getAllProducts() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/getAllProducts`
    );
  }

  getLookupIncentiveByCatId(catId: string) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/setupList/${catId}`
    );
  }

  //Incentive Module
  getAllIncentiveNewRequest(loanType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newRequestSetup/newRequest?loanType=${loanType}`
    );
  }

  saveIncentiveNewRequest(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newRequestSetup/newRequest`,
      data
    );
  }

  getAllIncentiveReviewRequest(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newRequestSetup/incentiveWf?loanType=${data.loanType}&prodType=${data.prodType}`
    );
  }

  saveIncentiveReviewRequest(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newRequestSetup/incentiveWf`,
      data
    );
  }

  getAllIncentiveTransportation(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newRequestSetup/transportation?loanType=${data.loanType}&prodType=${data.prodType}`
    );
  }

  saveIncentiveTransportation(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newRequestSetup/updateIncentiveTransportation`,
      data
    );
  }

  getAllIncentivTargetIssue(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newFundSetup/productivity?loanType=${data.loanType}&prodType=${data.prodType}`
    );
  }

  saveIncentiveTargetIssue(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newFundSetup/productivity`,
      data
    );
  }

  getAllIncentivWorkers(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newFundSetup/issueUsers?loanType=${data.loanType}&prodType=${data.prodType}`
    );
  }

  saveIncentiveWorkers(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newFundSetup/issueUsers`,
      data
    );
  }

  getAllIncentivMangers(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newFundSetup/issueManagers?loanType=${data.loanType}&prodType=${data.prodType}`
    );
  }

  saveIncentiveMangers(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/newFundSetup/issueManagers`,
      data
    );
  }

  getAllIncentiveExtra() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/extraIncentive`
    );
  }

  getIncentiveExtraBySeq(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/extraIncentive/${data.seq}`
    );
  }

  saveIncentiveExtra(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/extraIncentive`,
      data
    );
  }

  updateIncentiveExtra(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `incentive/extraIncentive`,
      data
    );
  }
  //Incentive Module
}
