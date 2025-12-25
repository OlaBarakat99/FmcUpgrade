import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupDisbursementModalComponent } from './group-disbursement-modal.component';

describe('GroupDisbursementModalComponent', () => {
  let component: GroupDisbursementModalComponent;
  let fixture: ComponentFixture<GroupDisbursementModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GroupDisbursementModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GroupDisbursementModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
