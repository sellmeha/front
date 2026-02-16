import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DonModalComponent } from './don-modal.component';

describe('DonModalComponent', () => {
  let component: DonModalComponent;
  let fixture: ComponentFixture<DonModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DonModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
