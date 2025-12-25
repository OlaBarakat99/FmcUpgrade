import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CreateFundPersonalRoutingModule } from './create-fund-personal-routing.module';
import { CreateFundPersonalComponent } from './create-fund-personal.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { ViewPdfFilesModule } from '@microSharedLib/shared/UI-Components/view-pdf-files/view-pdf-files.module';
import { CheckTabRolePipe } from '../pipes/check-tab-role.pipe';
import { CheckButtonRolePipe } from '../pipes/check-button-role.pipe';
import { FundPersonalModule } from '../fund-personal/fund-personal.module';
import { CreateFundPersonalDataComponent } from './components/fund-personal-data/create-fund-personal-data.component';

@NgModule({
  declarations: [CreateFundPersonalComponent, CreateFundPersonalDataComponent],
  imports: [
    CommonModule,
    CreateFundPersonalRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
    CheckTabRolePipe,
    CheckButtonRolePipe,
    ViewPdfFilesModule,
    FundPersonalModule,
  ],
  exports: [CreateFundPersonalComponent],
})
export class CreateFundPersonalModule {}
