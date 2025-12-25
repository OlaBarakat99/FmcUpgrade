import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskBranchComponent } from './risk-branch.component';

describe('RiskBranchComponent', () => {
  let component: RiskBranchComponent;
  let fixture: ComponentFixture<RiskBranchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RiskBranchComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RiskBranchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
