import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OffloadingService {
  constructor(private http: HttpCall) {}

  getAllOffloadingWorkFlowName(wfCode?: number) {
    if (wfCode) {
      return this.http.getAll<HttpResponseModel>(
        FusionServers.BASE_API_SERVER,
        `offloading/wfSetup/wfNames/${wfCode}`
      );
    } else {
      return this.http.getAll<HttpResponseModel>(
        FusionServers.BASE_API_SERVER,
        `offloading/wfSetup/wfNames`
      );
    }
  }

  uploadOffloading(data: any): Observable<any> {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/upload`,
      data
    );
  }

  uploadRetryOffloading(data: any): Observable<any> {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/upload`
    );
  }

  getInboxOffloadingData() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/inbox`
    );
  }

  getPullOffloadingData() {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/pull`,
      null
    );
  }

  approveOffloadingData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/approve`,
      data
    );
  }

  getAllExcuteOffloadingData() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/compleatedServices`
    );
  }

  excuteOffloadingData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/excute`,
      data
    );
  }
  transOffloadingData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/trans`,
      data
    );
  }

  deleteOffloadingData(wfCode: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStages?wfCode=${wfCode}`
    );
  }

  getOneOffloadingStage(wfcode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStages?wfCode=${wfcode}`
    );
  }

  getAllStages() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/OFFLOADING_WF_STAGES`
    );
  }

  saveApproveProcessData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStages`,
      data
    );
  }

  updateApproveProcessData(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStages`,
      data
    );
  }

  getAllStageButtons() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/OFFLOADING_WF_BTN`
    );
  }

  getWfStagesButtonById(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStagesBtn?stageId=${data.currentStageId}&wfCode=${data.currentWfCode}`
    );
  }

  addWfStagesButtonById(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStagesBtn`,
      data
    );
  }

  getAllStageTabs() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/OFFLOADING_WF_TABS`
    );
  }

  getWfStagesTabsById(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStagesTabs?stageId=${data.currentStageId}&wfCode=${data.currentWfCode}`
    );
  }

  addWfStagesTabsById(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStagesTabs`,
      data
    );
  }

  getWfStagesDocs(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStagesDoc?stageId=${data.currentStageId}&wfCode=${data.currentWfCode}`
    );
  }

  addWfStagesDocs(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStagesDoc`,
      data
    );
  }

  getAllWfRoles() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/ROLES`
    );
  }

  getWfStagesRolesById(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStagesRoles?stageId=${data.currentStageId}&wfCode=${data.currentWfCode}`
    );
  }

  addWfStagesRoles(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `offloading/wfSetup/wfStagesRoles`,
      data
    );
  }
}
