import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PrepareRightsComponent } from './prepare-rights.component';

const routes: Routes = [{ path: '', component: PrepareRightsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PrepareRightsRoutingModule {}
