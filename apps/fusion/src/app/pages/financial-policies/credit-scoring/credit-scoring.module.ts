import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CreditScoringRoutingModule } from './credit-scoring-routing.module';
import { CreditScoringComponent } from './credit-scoring.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditCreditScoringComponent } from './add-edit-credit-scoring/add-edit-credit-scoring.component';
import { AddEditCreditScoringTabsComponent } from './add-edit-credit-scoring-tabs/add-edit-credit-scoring.component-tabs';
import { SubQueryCreditScoringComponent } from './sub-query-credit-scoring/sub-query-credit-scoring.component';

@NgModule({
  declarations: [
    CreditScoringComponent,
    AddEditCreditScoringComponent,
    AddEditCreditScoringTabsComponent,
    SubQueryCreditScoringComponent,
  ],
  imports: [
    CommonModule,
    CreditScoringRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [CreditScoringComponent],
})
export class CreditScoringModule {}
