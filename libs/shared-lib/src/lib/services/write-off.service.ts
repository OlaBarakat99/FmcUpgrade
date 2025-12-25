import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WriteOffService {
  constructor(private http: HttpCall) {}

  geteAllWriteOffReasons() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/WRITEOFF_TYPE`
    );
  }

  geteAllWriteOffReasonsById(roleId:any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `writeOff/writeOffType?roleId=${roleId}`
    );
  }


  getAllProductTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `product-setup/products/getAllProducts`
    );
  }

  uploadWriteOff(data: any): Observable<any> {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `writeOff/upload`,
      data
    );
  }

  uploadRetryWriteOff(data: any): Observable<any> {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `writeOff/upload`
    );
  }

  getAllWriteOffData(currentStep?: number) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `writeOff/inbox/${currentStep}`
    );
  }

  

  approveWriteOffData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `writeOff/approve`,
      data
    );
  }

  excuteWriteOffData(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `writeOff/execute`,
      data
    );
  }

  getWriteOffGls(){
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `writeOff/writeOffGls`
    )
  }
}
