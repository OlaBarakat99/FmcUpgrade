export interface HttpResponseModel {
  status?: string;
  /** the  */
  statusCode?: number;
  result?: any;
  reports?: any;
  messages?: string[];
  errors?: any[string];
  pagable?: any;
}

export interface PagingModel {}
