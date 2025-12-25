import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class BanksService {
  private baseUrl = 'finance/bank';

  constructor(private http: HttpCall) {}

  getAllBanks() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/BANK`
    );
  }

  deleteBank(bankCode: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/deleteBank/${bankCode}`
    );
  }

  getOneBank(bankCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/${bankCode}`
    );
  }

  getOneAccount(bankCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/bankAccounts/${bankCode}`
    );
  }

  createBank(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}`,
      data
    );
  }

  createBankAccount(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/bankAccounts`,
      data
    );
  }

  updateBank(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}`,
      data
    );
  }

  updateBankAccount(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/bankAccounts`,
      data
    );
  }

  getBankGlNumberList() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/gl?glKind=3`
    );
  }
  getBankGlNumberListWithGlKind(glKind: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `finance/gl?glKind=${glKind}`
    );
  }
}
