import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BranchExchangeSafeRoutingModule } from './branch-exchange-safe-routing.module';
import { BranchExchangeSafeComponent } from './branch-exchange-safe.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { BranchExchangeSafeViewComponent } from './components/branch-exchange-safe-view/branch-exchange-safe-view.component';

@NgModule({
  declarations: [BranchExchangeSafeComponent, BranchExchangeSafeViewComponent],
  imports: [
    CommonModule,
    BranchExchangeSafeRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [BranchExchangeSafeComponent],
})
export class BranchExchangeSafeModule {}
