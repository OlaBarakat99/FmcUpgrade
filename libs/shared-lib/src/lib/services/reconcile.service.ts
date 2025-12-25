import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class ReconcileService {
  private baseUrl = 'reconsile';

  constructor(private http: HttpCall) {}

  getAllSenders() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/ePayment/senders`
    );
  }

  saveUploadFile(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/ePayment/uploadFile`,
      data
    );
  }

  getAllReconcileByStatus(status: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/ePayment/reconcileData/${status}`
    );
  }

  getAllReconcileFinishedData() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/ePayment/reconcileFinishedData`
    );
  }

  cancelReconcilePayment(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/ePayment/cancelPayment`,
      data
    );
  }

  ignoreTransactionReconcilePayment(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}/ePayment/ignoreTransaction`,
      data
    );
  }
}
