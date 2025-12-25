import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanOfficeServiceTransferComponent } from './loan-office-service-transfer.component';

describe('LoanOfficeServiceTransferComponent', () => {
  let component: LoanOfficeServiceTransferComponent;
  let fixture: ComponentFixture<LoanOfficeServiceTransferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoanOfficeServiceTransferComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoanOfficeServiceTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
