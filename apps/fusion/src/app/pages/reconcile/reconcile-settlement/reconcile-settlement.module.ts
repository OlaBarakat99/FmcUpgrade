import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReconcileSettlementRoutingModule } from './reconcile-settlement-routing.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { ReconcileSettlementComponent } from './reconcile-settlement.component';
import { ReconcileSettlementTableComponent } from './reconcile-settlement-table/reconcile-settlement-table.component';

@NgModule({
  declarations: [ReconcileSettlementComponent, ReconcileSettlementTableComponent],
  imports: [
    CommonModule,
    ReconcileSettlementRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class ReconcileSettlementModule {}
