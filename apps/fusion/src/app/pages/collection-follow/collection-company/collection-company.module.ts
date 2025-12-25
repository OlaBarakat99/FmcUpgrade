import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CollectionCompanyRoutingModule } from './collection-company-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CollectionCompanyComponent } from './collection-company.component';
import { AddEditCollectionCompanyComponent } from './add-edit-collection-company/add-edit-collection-company.component';

@NgModule({
  declarations: [CollectionCompanyComponent, AddEditCollectionCompanyComponent],
  imports: [
    CommonModule,
    CollectionCompanyRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CollectionCompanyModule {}
