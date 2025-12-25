import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CollectionFundingUploadComponent } from './collection-funding-upload.component';

const routes: Routes = [{ path: '', component: CollectionFundingUploadComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CollectionFundingUploadRoutingModule {}
