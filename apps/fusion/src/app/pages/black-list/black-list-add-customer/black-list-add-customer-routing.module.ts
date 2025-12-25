import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BlackListAddCustomerComponent } from './black-list-add-customer.component';

const routes: Routes = [{ path: '', component: BlackListAddCustomerComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BlackListAddCustomerRoutingModule { }
