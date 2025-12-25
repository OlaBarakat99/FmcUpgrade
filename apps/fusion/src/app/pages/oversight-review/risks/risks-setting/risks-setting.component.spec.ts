import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RisksSettingComponent } from './risks-setting.component';

describe('RisksSettingComponent', () => {
  let component: RisksSettingComponent;
  let fixture: ComponentFixture<RisksSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RisksSettingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RisksSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
