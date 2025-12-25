import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CollectionFollowFundingComponent } from './collection-follow-funding.component';

const routes: Routes = [{ path: '', component: CollectionFollowFundingComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionFollowFundingRoutingModule {}
