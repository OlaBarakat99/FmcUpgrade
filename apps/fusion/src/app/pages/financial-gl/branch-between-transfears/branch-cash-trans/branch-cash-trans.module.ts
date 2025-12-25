import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchCashTransRoutingModule } from './branch-cash-trans-routing.module';
import { BranchCashTransComponent } from './branch-cash-trans.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { BranchCashAddEditComponent } from './branch-cash-add-edit/branch-cash-add-edit.component';

@NgModule({
  declarations: [BranchCashTransComponent,BranchCashAddEditComponent],
  imports: [
    CommonModule,
    BranchCashTransRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [BranchCashTransComponent,BranchCashAddEditComponent],
})
export class BranchExchangeSafeModule {}
