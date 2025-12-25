import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GlDeleteComponent } from './gl-delete.component';

const routes: Routes = [
  { path: '', component: GlDeleteComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GlDeleteRoutingModule { }
