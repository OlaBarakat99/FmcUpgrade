import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RequestLogService implements HttpInterceptor {
  constructor() { }
  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // this.globalService.show();
    console.info(`Http Method: ${req.method.toUpperCase()}`);
    console.warn(`Http URL: ${req.url}`);
    // ConsoleService.info(`Requested URL: ${req.url}`);
    // ConsoleService.info(`Requested URL With Params: ${req.urlWithParams}`);
    return next.handle(req);
  }
}
