import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundingCloseComponent } from './funding-close.component';

const routes: Routes = [{path: '', component: FundingCloseComponent}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FundingCloseRoutingModule { }
