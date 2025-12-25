import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FinancialTreeRoutingModule } from './financial-tree-routing.module';
import { FinancialTreeComponent } from './financial-tree.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { AddEditFinancialTreeComponent } from './add-edit-financial-tree/add-edit-financial-tree.component';
import { ViewFinancialTreeComponent } from './view-financial-tree/view-financial-tree.component';
import { AddEditGlKindComponent } from './add-edit-gl-kind/add-edit-gl-kind.component';
import { AddEditGlBranchComponent } from './add-edit-gl-branch/add-edit-gl-branch.component';

@NgModule({
  declarations: [
    FinancialTreeComponent,
    AddEditFinancialTreeComponent,
    AddEditGlKindComponent,
    AddEditGlBranchComponent,
    ViewFinancialTreeComponent,
  ],
  imports: [
    CommonModule,
    FinancialTreeRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
  exports: [
    FinancialTreeComponent,
    AddEditFinancialTreeComponent,
    AddEditGlKindComponent,
    AddEditGlBranchComponent,
    ViewFinancialTreeComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FinancialTreeModule {}
