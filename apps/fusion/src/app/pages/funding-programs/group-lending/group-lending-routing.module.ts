import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GroupLendingComponent } from './group-lending.component';

const routes: Routes = [{ path: '', component: GroupLendingComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class  GroupLendingRoutingModule {}
