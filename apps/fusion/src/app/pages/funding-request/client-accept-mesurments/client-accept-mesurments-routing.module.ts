import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClientAcceptMesurmentsComponent } from './client-accept-mesurments.component';

const routes: Routes = [{ path: '', component: ClientAcceptMesurmentsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClientAcceptMesurmentsRoutingModule {}
