import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CollectionFollowRoutingModule } from './collection-follow-routing.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { CollectionFundingUploadComponent } from './collection-funding-upload/collection-funding-upload.component';
import { CollectionUserStateComponent } from './collection-user-state/collection-user-state.component';

@NgModule({
  declarations: [CollectionFundingUploadComponent, CollectionUserStateComponent],
  imports: [
    CommonModule,
    CollectionFollowRoutingModule,
    SharedFusionModule,
    UiComponentsModule,
  ],
})
export class CollectionFollowModule {}
