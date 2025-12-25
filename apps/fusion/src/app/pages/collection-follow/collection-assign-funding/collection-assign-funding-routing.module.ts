import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CollectionAssignFundingComponent } from './collection-assign-funding.component';

const routes: Routes = [{ path: '', component: CollectionAssignFundingComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionAssignFundingRoutingModule {}
