import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ExpensesService {
  baseUrl: string = 'expenses';
  baseUrl2: string = 'revenue';
  // private _approvedExpenses = new BehaviorSubject<any>(null);
  // _approvedExpenses$ = this._approvedExpenses.asObservable();

  constructor(private http: HttpCall) {}

  getAllExpensesDefine() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/define`
    );
  }
  getExecuted() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/getExecuted`
    );
  }
  getExecutedRev() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl2}/getExecuted`
    );
  }
  cancelExecuted(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/cancelExecuted`,
      data
    );
  }
  cancelExecutedRev(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl2}/cancelExecuted`,
      data
    );
  }
  getAllExpensesList() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/expList`
    );
  }

  getAllRevenueDefine() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl2}`
    );
  }

  getExpensesDataByCode(code: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/define/${code}`
    );
  }

  getRevenuDataByCode(code: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl2}/${code}`
    );
  }

  updateSetupExpenses(data: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/define`,
      data
    );
  }

  updateSetupRevenue(data: any, codeId: any) {
    return this.http.update<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl2}/${codeId}`,
      data
    );
  }

  saveSetupExpenses(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/define`,
      data
    );
  }

  saveSetupRevenue(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl2}`,
      data
    );
  }

  addExpenses(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/addBranchExp`,
      data
    );
  }

  getAllExpensesNotApproved() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/getNotApproved`
    );
  }
  getAllExpensesApproved() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/getApproved`
    );
  }

  getNotApprovedBySeq(seq: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/getNotApproved/${seq}`
    );
  }

  getAllExpensesNotApprovedByBrCode(brCode: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/getNotApproved?oprBrCode=${brCode}`
    );
  }

  //subject to handle expeses approved data
  // getApprovedExpenses(): any {
  //   return this._approvedExpenses.getValue();
  // }

  // setApprovedExpenses(expenses: any) {
  //   this._approvedExpenses.next(expenses);
  // }
  //subject to handle expeses approved data

  downloadDocumentFiles(seq: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/expensesDocsDownload/${seq}`
    );
  }

  confirmAndRejectExpenses(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/approveBranchExp`,
      data
    );
  }

  addRevenue(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `revenue/addBranchRev`,
      data
    );
  }
}
