import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchExchangeSafeComponent } from './branch-exchange-safe.component';

const routes: Routes = [{ path: '', component: BranchExchangeSafeComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchExchangeSafeRoutingModule {}
