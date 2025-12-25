import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddRevenueItemComponent } from './add-revenue-item.component';

const routes: Routes = [{ path: '', component: AddRevenueItemComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AddRevenueItemRoutingModule {}
