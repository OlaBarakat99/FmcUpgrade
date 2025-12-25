import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { PostponePremiumRoutingModule } from './postpone-premiums-routing.module';
import { PostponePremiumComponent } from './postpone-premiums.component';

@NgModule({
  declarations: [PostponePremiumComponent],
  imports: [
    CommonModule,
    PostponePremiumRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class PostponePremiumModule {}
