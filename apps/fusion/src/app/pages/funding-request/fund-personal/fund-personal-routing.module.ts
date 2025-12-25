import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundPersonalComponent } from './fund-personal.component';

const routes: Routes = [{path:'', component:FundPersonalComponent}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FundPersonalRoutingModule { }
