import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';

@Injectable({
  providedIn: 'root',
})
export class IscoreService {
  constructor(private http: HttpCall) {}

  getiScorerFields() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `iScore/iScorerFields`
    );
  }
  getiScorerFieldsOperators() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `iScore/iScorerFieldsOperators`
    );
  }
  getiScoreValueParameter() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `iScore/iScoreValueParameter`
    );
  }
  iscoreCriteria(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `iScore/iscoreCriteria`,
      data
    );
  }

  iscorePdf(custId: any) {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `iScore/getIscorePdf?nationalID=${custId}`
    );
  }
}
