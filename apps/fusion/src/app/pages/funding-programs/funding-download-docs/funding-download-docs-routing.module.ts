import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FundingDownloadDocsComponent } from './funding-download-docs.component';

const routes: Routes = [{ path: '', component: FundingDownloadDocsComponent }];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FundingDownloadDocsRoutingModule {}
