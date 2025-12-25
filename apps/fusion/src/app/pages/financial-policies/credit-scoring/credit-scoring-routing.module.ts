import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreditScoringComponent } from './credit-scoring.component';
import { AddEditCreditScoringComponent } from './add-edit-credit-scoring/add-edit-credit-scoring.component';

const routes: Routes = [
  {
    path: '',
    component: CreditScoringComponent,
  },
  {
    path: 'edit/:loanType/:riskCat',
    component: AddEditCreditScoringComponent,
  },
  {
    path: 'view/:loanType/:riskCat/:mode',
    component: AddEditCreditScoringComponent,
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CreditScoringRoutingModule {}
