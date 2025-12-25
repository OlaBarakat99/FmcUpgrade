import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PremiumCalcComponent } from './premium-calc.component';

const routes: Routes = [{ path: '', component: PremiumCalcComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PremiumCalcRoutingModule {}
