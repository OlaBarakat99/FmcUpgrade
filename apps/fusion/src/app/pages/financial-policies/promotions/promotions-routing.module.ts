import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PromotionsComponent } from './promotions.component';
import { AddEditPromotionsComponent } from './add-edit-promotions/add-edit-promotions.component';

const routes: Routes = [
  { path: '', component: PromotionsComponent },
  { path: 'add', component: AddEditPromotionsComponent },
  { path: 'edit/:id', component: AddEditPromotionsComponent },
  { path: 'view/:id/:mode', component: AddEditPromotionsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PromotionsRoutingModule {}
