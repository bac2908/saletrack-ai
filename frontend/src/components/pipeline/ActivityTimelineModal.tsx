import type { FormEvent } from 'react';
import { ArrowRight, MessageSquareText, Pencil, PlusCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { TrackActivity, TrackRecord, TrackRecordStatus } from '@saletrack/contracts';
import { trackRecordsService } from '../../services/trackRecordsService';
import Button from '../ui/Button';
import Loading from '../ui/Loading';
import Modal from '../ui/Modal';
import Textarea from '../ui/Textarea';

const statusLabels: Record<TrackRecordStatus, string> = {
  CLOSED: 'Đã chốt',
  CONTACTED: 'Đã liên hệ',
  LOST: 'Thất bại',
  NEW: 'Mới',
  POTENTIAL: 'Tiềm năng',
};

function activityContent(activity: TrackActivity) {
  if (activity.type === 'STATUS_CHANGED' && activity.fromStatus && activity.toStatus) {
    return `Chuyển từ “${statusLabels[activity.fromStatus]}” sang “${statusLabels[activity.toStatus]}”.`;
  }
  if (activity.type === 'CREATED') {
    return `Tạo cơ hội tại trạng thái “${statusLabels[activity.toStatus ?? 'NEW']}”.`;
  }
  if (activity.type === 'UPDATED') {
    return 'Cập nhật thông tin cơ hội.';
  }
  return activity.message;
}

function ActivityIcon({ activity }: { activity: TrackActivity }) {
  const className = 'h-4 w-4';
  if (activity.type === 'CREATED') return <PlusCircle className={className} />;
  if (activity.type === 'STATUS_CHANGED') return <ArrowRight className={className} />;
  if (activity.type === 'UPDATED') return <Pencil className={className} />;
  return <MessageSquareText className={className} />;
}

export default function ActivityTimelineModal({
  onClose,
  record,
}: {
  onClose: () => void;
  record: TrackRecord | null;
}) {
  const [activities, setActivities] = useState<TrackActivity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadActivities = useCallback(async () => {
    if (!record) return;
    setLoading(true);
    setError(null);
    try {
      setActivities(await trackRecordsService.getActivities(record.id));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Không thể tải lịch sử hoạt động');
    } finally {
      setLoading(false);
    }
  }, [record]);

  useEffect(() => {
    void loadActivities();
  }, [loadActivities]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!record || message.trim().length < 2) return;
    setSubmitting(true);
    setError(null);
    try {
      await trackRecordsService.addActivity(record.id, { message });
      setMessage('');
      await loadActivities();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Không thể thêm ghi chú');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal onClose={onClose} open={Boolean(record)} title={record ? `Hoạt động · ${record.customerName}` : 'Hoạt động'}>
      <form className="border-b border-surface-line pb-5" onSubmit={handleSubmit}>
        <Textarea
          label="Thêm ghi chú nghiệp vụ"
          maxLength={500}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ví dụ: Khách hẹn gọi lại vào chiều thứ Sáu"
          value={message}
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-xs text-text-muted">{message.length}/500</span>
          <Button disabled={submitting || message.trim().length < 2} type="submit">
            {submitting ? 'Đang lưu...' : 'Thêm ghi chú'}
          </Button>
        </div>
      </form>

      {error ? <p className="mt-4 text-sm text-danger-soft">{error}</p> : null}
      {loading ? <Loading /> : null}
      {!loading ? (
        <div className="mt-5 max-h-[420px] space-y-0 overflow-y-auto pr-2">
          {activities.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-muted">Chưa có hoạt động.</p>
          ) : null}
          {activities.map((activity, index) => (
            <article className="relative flex gap-4 pb-6" key={activity.id}>
              {index < activities.length - 1 ? (
                <span className="absolute bottom-0 left-4 top-8 w-px bg-surface-line" />
              ) : null}
              <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent-mint/30 bg-background text-accent-mint">
                <ActivityIcon activity={activity} />
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-sm leading-6 text-text-strong">{activityContent(activity)}</p>
                <p className="mt-1 text-xs text-text-muted">
                  {activity.actor?.name ?? 'Hệ thống'} ·{' '}
                  {new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(
                    new Date(activity.createdAt),
                  )}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </Modal>
  );
}
