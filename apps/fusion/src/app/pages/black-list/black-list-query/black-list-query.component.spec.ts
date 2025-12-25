import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BlackListQueryComponent } from './black-list-query.component';

describe('BlackListQueryComponent', () => {
  let component: BlackListQueryComponent;
  let fixture: ComponentFixture<BlackListQueryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BlackListQueryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BlackListQueryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
