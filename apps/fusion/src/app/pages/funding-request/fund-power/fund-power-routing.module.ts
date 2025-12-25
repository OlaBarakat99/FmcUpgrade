import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundPowerComponent } from './fund-power.component';

const routes: Routes = [{ path: '', component: FundPowerComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundPowerRoutingModule {}
