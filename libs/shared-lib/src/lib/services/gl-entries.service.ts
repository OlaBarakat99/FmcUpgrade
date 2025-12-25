import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class GlEntriesService {
  constructor(private http: HttpCall) {}

  getAllNarCode() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/NARRATIVE`
    );
  }

  getAllbranches() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/branch/getAllBranches`
    );
  }

  getAllGlNumber() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/gl`
    );
  }

  // getAllSubGlNumber() {
  //   return this.http.getAll<HttpResponseModel>(
  //     FusionServers.BASE_API_SERVER,
  //     `finance/gl`
  //   );
  // }

  getAllTransactionTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/DRCR`
    );
  }
  getLovBranches() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/branch/getLovBranch`
    );
  }

  createGlEntries(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/accountEntry/doTransActionProc`,
      data
    );
  }
}
