import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReviewWriteOffComponent } from './review-write-off.component';

const routes: Routes = [{ path: '', component: ReviewWriteOffComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReviewWriteOffRoutingModule {}
