import { render, screen } from '@testing-library/react';
import type { Question } from '@/lib/api/questions';
import { QuestionCard } from './question-card';

const question: Question = {
  id: 'question-id',
  roomId: 'room-id',
  author: {
    id: 'traveler-id',
    nickname: '제주여행자',
    badge: 'VERIFIED_TRAVELER',
  },
  category: 'WAITING',
  urgency: 'NORMAL',
  content: '현재 입장 대기 시간을 사진과 함께 확인하고 싶습니다.',
  contentFormat: 'PLAIN_TEXT',
  areaText: '제주공항',
  image: {
    url: '/api/v1/questions/question-id/image',
    originalName: '대기줄.png',
    mimeType: 'image/png',
  },
  sourceMessageId: null,
  status: 'OPEN',
  safetyNotice: null,
  answerCount: 0,
  acceptedAnswerId: null,
  expiresAt: '2026-08-02T00:00:00.000Z',
  resolvedAt: null,
  createdAt: '2026-08-01T00:00:00.000Z',
  updatedAt: '2026-08-01T00:00:00.000Z',
};

describe('QuestionCard topic evidence', () => {
  it('renders a protected topic image as subordinate evidence', () => {
    render(<QuestionCard question={question} timeZone="Asia/Seoul" />);
    expect(
      screen.getByRole('img', { name: '제주공항 토픽 첨부 사진' }),
    ).toHaveAttribute('src', question.image?.url);
    expect(screen.getByText('현장 사진')).toBeInTheDocument();
    expect(screen.getByText('진행 중')).toBeInTheDocument();
    expect(screen.getByText('0').closest('span')).toHaveTextContent('답변 0');
    expect(screen.queryByText('오늘 중')).not.toBeInTheDocument();
    expect(screen.getByText('대기 현황').parentElement).toHaveTextContent(
      '대기 현황진행 중',
    );
  });
});

describe('QuestionCard time zone', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-12-14T12:00:00.000Z') });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // 18:00 on Dec 12 in Berlin is 02:00 on Dec 13 in Seoul.
  const older: Question = {
    ...question,
    createdAt: '2026-12-12T17:00:00.000Z',
  };

  it("dates an older topic in the room's destination time zone", () => {
    render(<QuestionCard question={older} timeZone="Europe/Berlin" />);
    expect(screen.getByText('12월 12일')).toHaveAttribute(
      'datetime',
      older.createdAt,
    );
    expect(screen.queryByText('12월 13일')).not.toBeInTheDocument();
  });

  it('keeps Korean dates for a Seoul room', () => {
    render(<QuestionCard question={older} timeZone="Asia/Seoul" />);
    expect(screen.getByText('12월 13일')).toBeInTheDocument();
  });
});
