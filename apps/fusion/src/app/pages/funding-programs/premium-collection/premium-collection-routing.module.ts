import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PremiumCollectionComponent } from './premium-collection.component';

const routes: Routes = [{ path: '', component: PremiumCollectionComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PremiumCollectionRoutingModule {}
