import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BlackListCancelCustomerComponent } from './black-list-cancel-customer.component';

const routes: Routes = [{ path: '', component: BlackListCancelCustomerComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BlackListCancelCustomerRoutingModule { }
