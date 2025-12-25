import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PayOrderCommissionsComponent } from './pay-order-commissions.component';

const routes: Routes = [{ path: '', component: PayOrderCommissionsComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PayOrderCommissionsRoutingModule {}
