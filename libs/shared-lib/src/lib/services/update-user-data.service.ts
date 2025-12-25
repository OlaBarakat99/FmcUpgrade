import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class UpdateUserDataService {
  static treeMenuData: any = null;
  private baseUrl = 'adminController/userPW/';

  constructor(private http: HttpCall) {}

  getAllUsers(brCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/users/getLovUserByBrcode?brCode=${brCode}`
    );
  }

  getAllBranches() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/branch/getLovBranch`
    );
  }

  updateUserData(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}updateUser`,
      data
    );
  }
}
