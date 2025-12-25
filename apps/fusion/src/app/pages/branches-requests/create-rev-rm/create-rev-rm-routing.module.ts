import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreateRevComponent } from './create-rev.component';

const routes: Routes = [
  { path: '', component: CreateRevComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreateRevRmRoutingModule { }
