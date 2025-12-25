import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlEntriesComponent } from './gl-entries.component';

describe('GlEntriesComponent', () => {
  let component: GlEntriesComponent;
  let fixture: ComponentFixture<GlEntriesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GlEntriesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GlEntriesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
