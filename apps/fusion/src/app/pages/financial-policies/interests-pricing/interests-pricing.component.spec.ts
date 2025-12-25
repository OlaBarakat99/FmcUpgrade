import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterestsPricingComponent } from './interests-pricing.component';

describe('InterestsPricingComponent', () => {
  let component: InterestsPricingComponent;
  let fixture: ComponentFixture<InterestsPricingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InterestsPricingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InterestsPricingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
