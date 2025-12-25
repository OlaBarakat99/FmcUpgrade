import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AllocateBranchEntriesRoutingModule } from './allocate-branch-entries-routing.module';
import { AllocateBranchEntriesComponent } from './allocate-branch-entries.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';

@NgModule({
  declarations: [AllocateBranchEntriesComponent],
  imports: [CommonModule, AllocateBranchEntriesRoutingModule, SharedFusionModule, UiComponentsModule],
})
export class AllocateBranchEntriesModule {}
