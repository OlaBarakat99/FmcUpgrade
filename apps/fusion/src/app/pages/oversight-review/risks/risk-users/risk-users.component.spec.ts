import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RiskUsersComponent } from './risk-users.component';

describe('RiskUsersComponent', () => {
  let component: RiskUsersComponent;
  let fixture: ComponentFixture<RiskUsersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RiskUsersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RiskUsersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
