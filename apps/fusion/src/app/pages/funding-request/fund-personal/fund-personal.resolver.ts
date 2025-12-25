import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router } from '@angular/router';
import { FundingRequestService } from '@microSharedLib/services/funding-request.service';
import { Observable, of, throwError } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';

interface ResolvedFundData {
  fund: any;
  authority: any;
}

@Injectable({
  providedIn: 'root'
})
export class FundPersonalResolver implements Resolve<ResolvedFundData | null> {
  constructor(
    private fundService: FundingRequestService,
    private router: Router
  ) {}

  resolve(route: ActivatedRouteSnapshot): Observable<ResolvedFundData | null> {
    const serviceId = route.params['serviceId'];
    const stepId = route.params['stepId'];

    if (!serviceId || !stepId) {
      this.router.navigate(['/funding-requests']);
      return of(null);
    }

    return this.fundService.getOneFundService(serviceId).pipe(
      switchMap(fundResponse => {
        if (!fundResponse?.result) {
          return throwError(() => new Error('Fund data not found'));
        }

        const wfCode = fundResponse.result.wfCode;
        
        return this.fundService.getAuthority(stepId, wfCode).pipe(
          map(authorityResponse => ({
            fund: fundResponse.result,
            authority: authorityResponse?.result
          }))
        );
      }),
      catchError(error => {
        console.error('Error in FundPersonalResolver:', error);
        this.router.navigate(['/funding-requests']);
        return of(null);
      })
    );
  }
} 