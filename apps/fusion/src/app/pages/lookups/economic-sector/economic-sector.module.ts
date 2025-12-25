import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EconomicSectorRoutingModule } from './economic-sector-routing.module';
import { EconomicSectorComponent } from './economic-sector.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AnalyticEconomicSectorComponent } from './analytic-economic-sector/analytic-economic-sector.component';
import { SubsidiaryEconomicSectorComponent } from './subsidiary-economic-sector/subsidiary-economic-sector.component';
import { AnalyticEconomicAddEditComponent } from './analytic-economic-add-edit/analytic-economic-add-edit.component';
import { SubsidiaryEconomicAddEditComponent } from './subsidiary-economic-add-edit/subsidiary-economic-add-edit.component';

@NgModule({
  declarations: [
    EconomicSectorComponent,
    AnalyticEconomicSectorComponent,
    SubsidiaryEconomicSectorComponent,
    AnalyticEconomicAddEditComponent,
    SubsidiaryEconomicAddEditComponent,
  ],
  imports: [
    CommonModule,
    EconomicSectorRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [],
})
export class EconomicSectorModule {}
