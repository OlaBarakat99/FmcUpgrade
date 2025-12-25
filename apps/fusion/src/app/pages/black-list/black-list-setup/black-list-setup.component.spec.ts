import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BlackListSetupComponent } from './black-list-setup.component';

describe('BlackListSetupComponent', () => {
  let component: BlackListSetupComponent;
  let fixture: ComponentFixture<BlackListSetupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BlackListSetupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BlackListSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
