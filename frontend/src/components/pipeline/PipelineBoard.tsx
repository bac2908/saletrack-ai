import { Clock3, GripVertical, History, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TRACK_STATUSES, type PipelineData, type TrackRecord, type TrackRecordStatus } from '@saletrack/contracts';
import { formatCurrency } from '../../utils/formatCurrency';

const stageMeta: Record<TrackRecordStatus, { accent: string; label: string }> = {
  CLOSED: { accent: 'border-accent-mint', label: 'Đã chốt' },
  CONTACTED: { accent: 'border-accent-ice', label: 'Đã liên hệ' },
  LOST: { accent: 'border-danger-soft', label: 'Thất bại' },
  NEW: { accent: 'border-surface-line', label: 'Mới' },
  POTENTIAL: { accent: 'border-accent-amber', label: 'Tiềm năng' },
};

interface PipelineBoardProps {
  data: PipelineData;
  movingId: number | null;
  onMove: (record: TrackRecord, status: TrackRecordStatus) => Promise<void>;
  onOpenActivity: (record: TrackRecord) => void;
  onOpenInsight: (record: TrackRecord) => void;
  search: string;
}

export default function PipelineBoard({
  data,
  movingId,
  onMove,
  onOpenActivity,
  onOpenInsight,
  search,
}: PipelineBoardProps) {
  const [draggedRecord, setDraggedRecord] = useState<TrackRecord | null>(null);
  const normalizedSearch = search.trim().toLocaleLowerCase('vi');

  const visibleStages = useMemo(
    () =>
      Object.fromEntries(
        TRACK_STATUSES.map((status) => {
          const records = data.stages[status].records.filter((record) => {
            if (!normalizedSearch) {
              return true;
            }
            return [record.customerName, record.agency?.name, record.agency?.sale?.name]
              .filter(Boolean)
              .some((value) => value!.toLocaleLowerCase('vi').includes(normalizedSearch));
          });
          return [status, records];
        }),
      ) as Record<TrackRecordStatus, TrackRecord[]>,
    [data, normalizedSearch],
  );

  return (
    <div className="overflow-x-auto p-5">
      <div className="grid min-w-[1480px] grid-cols-5 gap-4">
        {TRACK_STATUSES.map((status) => {
          const records = visibleStages[status];
          const revenue = records.reduce((total, record) => total + record.expectedRevenue, 0);
          const meta = stageMeta[status];

          return (
            <section
              className={`min-h-[520px] rounded-lg border-t-2 bg-background/50 ${meta.accent}`}
              key={status}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (draggedRecord && draggedRecord.status !== status) {
                  void onMove(draggedRecord, status);
                }
                setDraggedRecord(null);
              }}
            >
              <header className="border-b border-surface-line p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold text-text-strong">{meta.label}</h3>
                  <span className="rounded-full bg-surface-card-high px-2.5 py-1 font-mono text-xs text-text-muted">
                    {records.length}
                  </span>
                </div>
                <p className="mt-2 font-mono text-xs text-text-muted">{formatCurrency(revenue)}</p>
              </header>

              <div className="space-y-3 p-3">
                {records.length === 0 ? (
                  <div className="rounded-md border border-dashed border-surface-line px-4 py-8 text-center text-sm text-text-muted">
                    Thả cơ hội vào đây
                  </div>
                ) : null}
                {records.map((record) => (
                  <article
                    className={`rounded-lg border border-surface-line bg-surface-card p-4 shadow-sm transition hover:border-accent-mint/50 ${
                      movingId === record.id ? 'pointer-events-none opacity-50' : ''
                    }`}
                    draggable
                    key={record.id}
                    onDragEnd={() => setDraggedRecord(null)}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData('text/plain', String(record.id));
                      setDraggedRecord(record);
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <GripVertical className="mt-0.5 h-4 w-4 shrink-0 cursor-grab text-text-muted" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-text-strong">{record.customerName}</p>
                        <p className="mt-1 truncate text-xs text-text-muted">
                          {record.agency?.name ?? 'Chưa gán đại lý'}
                        </p>
                      </div>
                      <span className="font-mono text-[10px] text-text-muted">#{record.id}</span>
                    </div>

                    <p className="mt-4 font-mono text-sm font-semibold text-accent-mint">
                      {formatCurrency(record.expectedRevenue)}
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-text-muted">
                      <Clock3 className="h-3.5 w-3.5" />
                      {record.agency?.sale?.name ?? 'Chưa gán Sale'}
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-surface-line pt-3">
                      <select
                        aria-label={`Chuyển trạng thái ${record.customerName}`}
                        className="h-8 min-w-0 flex-1 rounded border border-surface-line bg-background px-2 text-xs text-text-strong outline-none focus:border-accent-mint"
                        disabled={movingId === record.id}
                        onChange={(event) => void onMove(record, event.target.value as TrackRecordStatus)}
                        value={record.status}
                      >
                        {TRACK_STATUSES.map((option) => (
                          <option key={option} value={option}>
                            {stageMeta[option].label}
                          </option>
                        ))}
                      </select>
                      <button
                        aria-label={`Tạo AI insight cho ${record.customerName}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-surface-line text-text-muted transition hover:border-accent-mint hover:text-accent-mint"
                        onClick={() => onOpenInsight(record)}
                        title="AI insight"
                        type="button"
                      >
                        <Sparkles className="h-4 w-4" />
                      </button>
                      <button
                        aria-label={`Xem lịch sử ${record.customerName}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-surface-line text-text-muted transition hover:border-accent-mint hover:text-accent-mint"
                        onClick={() => onOpenActivity(record)}
                        title="Lịch sử hoạt động"
                        type="button"
                      >
                        <History className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
