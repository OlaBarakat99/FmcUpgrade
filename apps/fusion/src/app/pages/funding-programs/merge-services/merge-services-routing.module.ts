import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MergeServicesComponent } from './merge-services.component';

const routes: Routes = [{ path: '', component: MergeServicesComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MergeServicesRoutingModule {}
