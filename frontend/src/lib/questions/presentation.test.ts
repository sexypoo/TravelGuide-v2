import {
  chatDateKey,
  formatChatTime,
  formatDateTime,
  formatRelativeTime,
  formatTopicCardTime,
} from './presentation';

describe('question presentation', () => {
  it('uses a compact live-room timestamp for today and a date for older topics', () => {
    const reference = new Date('2026-08-18T03:00:00.000Z');

    expect(formatTopicCardTime('2026-08-18T01:28:00.000Z', reference)).toBe(
      '오늘 오전 10:28',
    );
    expect(formatTopicCardTime('2026-08-17T01:28:00.000Z', reference)).toBe(
      '8월 17일',
    );
  });
});

describe('formatRelativeTime', () => {
  const now = new Date('2026-10-18T05:00:00.000Z');

  it('uses minutes and hours for recent times and a date after a day', () => {
    expect(formatRelativeTime('2026-10-18T04:59:40.000Z', now)).toBe('방금');
    expect(formatRelativeTime('2026-10-18T04:48:00.000Z', now)).toBe('12분 전');
    expect(formatRelativeTime('2026-10-18T02:00:00.000Z', now)).toBe(
      '3시간 전',
    );
    expect(formatRelativeTime('2026-10-16T05:00:00.000Z', now)).toBe(
      '10월 16일',
    );
  });

  it('dates older times in the given zone and defaults to Korean time', () => {
    // 18:00 on Dec 12 in Berlin is 02:00 on Dec 13 in Seoul.
    const value = '2026-12-12T17:00:00.000Z';
    const later = new Date('2026-12-14T12:00:00.000Z');

    expect(formatRelativeTime(value, later)).toBe('12월 13일');
    expect(formatRelativeTime(value, later, 'ko', 'Asia/Seoul')).toBe(
      '12월 13일',
    );
    expect(formatRelativeTime(value, later, 'ko', 'Europe/Berlin')).toBe(
      '12월 12일',
    );
    expect(formatRelativeTime(value, later, 'en', 'Europe/Berlin')).toBe(
      'Dec 12',
    );
  });

  it('falls back to Korean time for an unknown zone name', () => {
    const value = '2026-12-12T17:00:00.000Z';
    const later = new Date('2026-12-14T12:00:00.000Z');

    expect(formatRelativeTime(value, later, 'ko', 'Not/AZone')).toBe(
      '12월 13일',
    );
  });

  it('keeps relative output within a day regardless of zone', () => {
    expect(
      formatRelativeTime(
        '2026-10-18T02:00:00.000Z',
        now,
        'ko',
        'Europe/Berlin',
      ),
    ).toBe('3시간 전');
    expect(
      formatRelativeTime(
        '2026-10-18T04:48:00.000Z',
        now,
        'en',
        'Europe/Berlin',
      ),
    ).toBe('12 min ago');
  });
});

describe('room time zones', () => {
  // 22:30 in Seoul is 14:30 in Berlin during German winter time.
  const value = '2026-12-01T13:30:00.000Z';

  it('formats times in the given zone and defaults to Korean time', () => {
    expect(formatChatTime(value)).toBe('오후 10:30');
    expect(formatChatTime(value, 'ko', 'Europe/Berlin')).toBe('오후 02:30');
    expect(formatDateTime(value, 'en', 'Europe/Berlin')).toBe(
      'Dec 1, 02:30 PM',
    );
  });

  it('keys calendar days by the given zone', () => {
    const lateEvening = '2026-12-01T16:00:00.000Z';
    expect(chatDateKey(lateEvening)).toBe('2026-12-02');
    expect(chatDateKey(lateEvening, 'Europe/Berlin')).toBe('2026-12-01');
  });

  it('falls back to Korean time for an unknown zone name', () => {
    expect(formatChatTime(value, 'ko', 'Not/AZone')).toBe('오후 10:30');
  });
});
