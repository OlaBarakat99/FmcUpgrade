import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClientInquiryComponent } from './client-inquiry.component';

const routes: Routes = [{ path: '', component: ClientInquiryComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClientInquiryRoutingModule {}
