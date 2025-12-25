import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MerchantsComponent } from './merchants.component';
import { MerchantsAddEditComponent } from './merchants-add-edit/merchants-add-edit.component';

const routes: Routes = [
  { path: '', component: MerchantsComponent },
  { path: 'add', component: MerchantsAddEditComponent },
  { path: 'edit/:id', component: MerchantsAddEditComponent },
  { path: 'view/:id/:mode', component: MerchantsAddEditComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantsRoutingModule { }
