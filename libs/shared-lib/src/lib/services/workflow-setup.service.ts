import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';

@Injectable({
  providedIn: 'root',
})
export class WorkflowSetupService {
  constructor(private http: HttpCall) {}

  getAllWorkflowData() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/WF_NAME`
    );
  }

  getWorkflowStages() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/WF_STAGE`
    );
  }

  getOneWorkflow(wfcode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/wf/stage/${wfcode}`
    );
  }

  createWorkflow(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/wf/wfSetupSatges`,
      data
    );
  }

  updateWorkflow(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/wf/wfSetupSatges`,
      data
    );
  }

  copyWorkflow(codeId: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/wf/copyWf/${codeId}`,
      {}
    );
  }
  deleteWorkflow(codeId: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/wf/${codeId}`,
      {}
    );
  }
}
