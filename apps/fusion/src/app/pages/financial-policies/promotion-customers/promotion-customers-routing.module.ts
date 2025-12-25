import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PromotionCustomersComponent } from './promotion-customers.component';
import { AddEditPRomotionCustomersComponent } from './add-edit-promotion-customers/add-edit-promotion-customers.component';

const routes: Routes = [
  { path: '', component: PromotionCustomersComponent },
  { path: 'add', component: AddEditPRomotionCustomersComponent },
  { path: 'view/:id/:mode', component: AddEditPRomotionCustomersComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PromotionCustomersRoutingModule {}
