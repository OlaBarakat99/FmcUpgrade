import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewWriteOffComponent } from './review-write-off.component';

describe('ReviewWriteOffComponent', () => {
  let component: ReviewWriteOffComponent;
  let fixture: ComponentFixture<ReviewWriteOffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReviewWriteOffComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewWriteOffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
