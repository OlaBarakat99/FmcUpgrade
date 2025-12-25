import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundGroupComponent } from './fund-group.component';

const routes: Routes = [{ path: '', component: FundGroupComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundGroupRoutingModule {}
