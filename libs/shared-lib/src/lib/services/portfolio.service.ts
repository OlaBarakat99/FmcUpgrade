import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';

@Injectable({
  providedIn: 'root',
})
export class PortfolioService {
  constructor(private http: HttpCall) {}

  //branch risk tab
  getBranchRiskByBrCode(brCode: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/branch/riskByBrcode/${brCode}`
    );
  }
  //branch risk tab

  //update branch risk tab
  updateBranchRiskByBrCode(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/branch/updateRiskBranch`,
      data
    );
  }
  //update branch risk tab

  //users risk tab
  getUserRiskByUsrNo(usrNo: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/data/loRisk?usrNo=${usrNo}`
    );
  }

  updateUserRisk(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/users/updateRiskUserData`,
      data
    );
  }
  //users risk tab

  //black-list-customer-screen
  getBlackListReasons() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/BLST_REASON`
    );
  }

  addCustomerBlackList(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `blackList/blackListCustAdd`,
      data
    );
  }
  //black-list-customer-screen

  //black-list-setup
  getAllProducts(loanType: number, prodType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `blackList/backlistSetup?loanType=${loanType}&prodType=${prodType}`
    );
  }

  updateBlackListSetup(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `blackList/backlistSetup`,
      data
    );
  }
  //black-list-setup

  //get all black list customer
  getAllBlackListCustomers() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `blackList/blackListCustQuery`
    );
  }
  //get all black list customer
  searchForBlackListCustomers(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `blackList/blackListCustQuery`,
      data
    );
  }
  //Search for black list customer

  //get customer name
  getCustomerNameByIdNumber(userNo: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `blackList/blackListCustQuery?idNo=${userNo}`
    );
  }
  //get customer name

  //black-list-cancel
  deleteCustomerBlackList(data: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `blackList/blackListCustDel`,
      data
    );
  }
  deleteBlackList(data: any) {
    return this.http.delete<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `blackList/blackListDel`,
      data
    );
  }
  //black-list-cancel

  //loan officer service data transfer
  addLoOfficeServiceDataTransferPerProducts(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/serviceTransfer/perProducts`,
      data
    );
  }

  addLoOfficeServiceDataTransferPerServices(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/serviceTransfer/perService`,
      data
    );
  }
  //loan officer service data transfer

  //branch service transfer
  addBranchServiceDataTransfer(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/serviceTransfer/perBranch`,
      data
    );
  }
  //branch service transfer

  //provision-layers
  getAllProvisionByProdAndLoan(prodType: number, loanType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/provision/layers?loanType=${loanType}&prodType=${prodType}`
    );
  }

  updateProvisionLayers(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/provision/layers`,
      data
    );
  }
  //provision-layers

  //Risks
  getAllRiskByProdAndLoan(prodType: number, loanType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/setup?loanType=${loanType}&prodType=${prodType}`
    );
  }

  updateRiskLayers(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/setup`,
      data
    );
  }

  getRiskBranchLo(prodType: number, loanType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/brLoSetup?loanType=${loanType}&prodType=${prodType}`
    );
  }

  updateRiskBranchLo(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/brLoSetup`,
      data
    );
  }

  getRiskPortfolio(prodType: number, loanType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/portfoiloLoSetup?prodType=${prodType}&loanType=${loanType}`
    );
  }

  updateRiskPortfolio(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/portfoiloLoSetup`,
      data
    );
  }

  getUserRisk(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/data/loRisk?brCode=${data.brCode}&loanType=${data.loanType}&prodType=${data.prodType}&usrNo=${data.usrNo}`
    );
  }

  updateUsersRisk(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/data/loRisk`,
      data
    );
  }

  getBranchRisk(data: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/data/branchRisk?brCode=${data.brCode}&loanType=${data.loanType}&prodType=${data.prodType}`
    );
  }

  updateBranchesRisk(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/data/branchRisk`,
      data
    );
  }

  getRiskBranchLimit(prodType: number, loanType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/creditLimitBranches?prodType=${prodType}&loanType=${loanType}`
    );
  }

  updateRiskBranchLimit(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/creditLimitBranches`,
      data
    );
  }

  getRiskEconomicLimit(prodType: number, loanType: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/economyCreditLimit?prodType=${prodType}&loanType=${loanType}`
    );
  }

  updateRiskEconomicLimit(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `portifolio/risk/economyCreditLimit`,
      data
    );
  }
  //Risks
}
