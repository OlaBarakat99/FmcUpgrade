import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UpdateFundSegmentationComponent } from './update-fund-segmentation.component';

const routes: Routes = [{ path: '', component: UpdateFundSegmentationComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UpdateFundSegmentationRoutingModule {}
