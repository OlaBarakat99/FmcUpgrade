import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RightReviewComponent } from './right-review.component';

const routes: Routes = [{ path: '', component: RightReviewComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RightReviewRoutingModule {}
