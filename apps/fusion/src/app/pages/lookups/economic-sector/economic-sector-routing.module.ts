import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EconomicSectorComponent } from './economic-sector.component';

const routes: Routes = [{ path: '', component: EconomicSectorComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EconomicSectorRoutingModule {}
