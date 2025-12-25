import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IssueSourceComponent } from './issue-source.component';
import { SharedFusionModule } from '@microSharedLib/shared/SharedFusion.module';
import { UiComponentsModule } from '@microSharedLib/shared/UI-Components/UI-Components.module';
import { IssueSoruceRoutingModule } from './issue-soruce-routing.module';
import { AddEditIssueSourceComponent } from './add-edit-issue-source/add-edit-issue-source.component';
import { BannedBranchesIssueSourceComponent } from './banned-branches/banned-branches.component';
import { DataBindingIssueSourceComponent } from './data-binding/data-binding.component';

@NgModule({
  declarations: [
    IssueSourceComponent,
    AddEditIssueSourceComponent,
    BannedBranchesIssueSourceComponent,
    DataBindingIssueSourceComponent,
  ],
  imports: [
    CommonModule,
    IssueSoruceRoutingModule,
    UiComponentsModule,
    SharedFusionModule,
  ],
})
export class IssueSoruceModule {}
