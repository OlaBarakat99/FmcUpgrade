import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';
import { HttpResponseModel } from '@microSharedLib/core/models/interfaace/HttpResponseModel.interface';
import { FusionServers } from '@microSharedLib/core/models/enum/FusionServers.enum';

@Injectable({
  providedIn: 'root',
})
export class BooksService {
  private baseUrl = 'books/';

  constructor(private http: HttpCall) {}

  getAllBooks() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}get`
    );
  }

  getBookByCoe(code: any) {
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}get/${code}`
    );
  }
  getSingelBook(bookCode:any){
    return this.http.getOne<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}getbook?code=${bookCode}`
    );
  }
  getAllBooksTypes() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `adminController/domainsUserData/byCatId/BOOK_TYPE`
    );
  }

  getAllBooksAssignTo() {
    return this.http.getAll<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `lookups/domainsSysData/BOOK_ASSIGN_TO`
    );
  }

  booksDefine(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}define`,
      data
    );
  }

  booksAssign(data: any) {
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}assign`,
      data
    );
  }
  unAssignBooks(data:any){
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}unAssign`,
      data
    )
  }
  
  unDefineBooks(data:any){
    return this.http.post<HttpResponseModel>(
      FusionServers.BASE_API_SERVER,
      `${this.baseUrl}unDefine`,
      data
    )
  }
}
