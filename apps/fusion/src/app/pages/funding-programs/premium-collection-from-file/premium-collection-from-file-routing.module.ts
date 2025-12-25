import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PremiumCollectionFromFileComponent } from './premium-collection-from-file.component';

const routes: Routes = [{ path: '', component: PremiumCollectionFromFileComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PremiumCollectionFromFileRoutingModule {}
