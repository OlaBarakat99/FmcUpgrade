import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupDisbursementComponent } from './group-disbursement.component';

describe('GroupDisbursementComponent', () => {
  let component: GroupDisbursementComponent;
  let fixture: ComponentFixture<GroupDisbursementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GroupDisbursementComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GroupDisbursementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
