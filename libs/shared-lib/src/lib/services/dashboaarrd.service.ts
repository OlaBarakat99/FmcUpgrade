import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class DashboaarrdService {
  private baseUrl = '';
  constructor(private http: HttpCall) {}
}
