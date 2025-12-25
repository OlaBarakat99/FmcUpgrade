import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CancelCloseFundComponent } from './cancel-close-fund.component';

const routes: Routes = [{ path: '', component: CancelCloseFundComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CancelCloseFundRoutingModule {}
