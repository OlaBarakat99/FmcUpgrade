import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TanmFundingRequestComponent } from './tanm-funding-request.component';

const routes: Routes = [
  {path : '', component : TanmFundingRequestComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TanmFundingRequestRoutingModule { }
