import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundingRequestFromFileComponent } from './funding-request-from-file.component';

const routes: Routes = [
  { path: '', component: FundingRequestFromFileComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FundingRequestFromFileRoutingModule { }
