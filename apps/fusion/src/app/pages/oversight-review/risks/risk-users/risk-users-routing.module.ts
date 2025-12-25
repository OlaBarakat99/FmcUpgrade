import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RiskUsersComponent } from './risk-users.component';

const routes: Routes = [{ path: '', component: RiskUsersComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RiskUsersRoutingModule {}
