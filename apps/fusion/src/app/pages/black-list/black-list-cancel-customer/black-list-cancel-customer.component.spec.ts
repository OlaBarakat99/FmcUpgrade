import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BlackListCancelCustomerComponent } from './black-list-cancel-customer.component';

describe('BlackListCancelCustomerComponent', () => {
  let component: BlackListCancelCustomerComponent;
  let fixture: ComponentFixture<BlackListCancelCustomerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BlackListCancelCustomerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BlackListCancelCustomerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
