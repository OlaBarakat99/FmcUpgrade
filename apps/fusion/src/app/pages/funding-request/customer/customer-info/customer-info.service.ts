import { Injectable } from '@angular/core';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { HttpCall } from '@microSharedLib/services/http/HttpCall.service';
import { NgxSpinnerService } from 'ngx-spinner';

@Injectable({
  providedIn: 'root',
})
export class CustomerQueryService {
  constructor(private http: HttpCall, private spinnerService: NgxSpinnerService) {}
  customerQuery(idno: string) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      'query/customer',
      { idno }
    );
  }
}
