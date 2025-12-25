import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RmRevCreateComponent } from './rm-rev-create.component';

const routes: Routes = [
  {path : '', component : RmRevCreateComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RmRevReviewRoutingModule { }
