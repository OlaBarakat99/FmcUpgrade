import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExcuteWriteOffComponent } from './excute-write-off.component';

describe('ExcuteWriteOffComponent', () => {
  let component: ExcuteWriteOffComponent;
  let fixture: ComponentFixture<ExcuteWriteOffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExcuteWriteOffComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExcuteWriteOffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
