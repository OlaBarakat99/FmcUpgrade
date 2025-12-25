import { Injectable } from '@angular/core';
import { HttpCall } from './http/HttpCall.service';

@Injectable({
  providedIn: 'root',
})
export class RightAsssignmentService {
  constructor(private http: HttpCall) {}
}
