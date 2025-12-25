import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class UpdatePwService {
  static treeMenuData: any = null;
  private baseUrl = 'adminController/users/';

  constructor(private http: HttpCall) {}

  updatePassword(usrNo: number, pw: string) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}updateUserPassword?usrNo=${usrNo}&pw=${pw}`,
      null
    );
  }

  getAllUsers(brCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/users/getLovUserByBrcode?brCode=${brCode}`
    );
  }
}
