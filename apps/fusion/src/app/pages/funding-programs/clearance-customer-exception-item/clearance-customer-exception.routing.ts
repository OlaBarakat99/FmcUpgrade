import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClearanceCustomerExceptionComponent } from './clearance-customer-exception.component';

const routes: Routes = [{ path: '' ,component:ClearanceCustomerExceptionComponent}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClearanceCustomerExceptionRoutingModule {}
