import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerBasicDataComponent } from './customer-basic-data.component';

describe('CustomerBasicDataComponent', () => {
  let component: CustomerBasicDataComponent;
  let fixture: ComponentFixture<CustomerBasicDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomerBasicDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerBasicDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
