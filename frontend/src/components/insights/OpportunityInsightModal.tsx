import { AlertTriangle, BrainCircuit, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { InsightPriority, OpportunityInsight, TrackRecord } from '@saletrack/contracts';
import { trackRecordsService } from '../../services/trackRecordsService';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Loading from '../ui/Loading';
import Modal from '../ui/Modal';

const priorityMeta: Record<InsightPriority, { label: string; tone: 'default' | 'danger' | 'warning' }> = {
  HIGH: { label: 'Ưu tiên cao', tone: 'danger' },
  LOW: { label: 'Ưu tiên thấp', tone: 'default' },
  MEDIUM: { label: 'Ưu tiên vừa', tone: 'warning' },
};

export default function OpportunityInsightModal({
  onClose,
  record,
}: {
  onClose: () => void;
  record: TrackRecord | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [insight, setInsight] = useState<OpportunityInsight | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setError(null);
    setInsight(null);
    setLoading(false);
  }, [record?.id]);

  async function generate(refresh: boolean) {
    if (!record || loading) return;
    setLoading(true);
    setError(null);
    try {
      setInsight(await trackRecordsService.generateInsight(record.id, { refresh }));
    } catch (generateError) {
      setError(generateError instanceof Error ? generateError.message : 'Không thể tạo insight cho cơ hội');
    } finally {
      setLoading(false);
    }
  }

  const probabilityTone =
    (insight?.winProbability ?? 0) >= 70
      ? 'bg-accent-mint'
      : (insight?.winProbability ?? 0) >= 40
        ? 'bg-accent-amber'
        : 'bg-danger-soft';

  return (
    <Modal
      onClose={onClose}
      open={Boolean(record)}
      title={record ? `AI Insight · ${record.customerName}` : 'AI Insight'}
    >
      <div className="max-h-[72vh] overflow-y-auto pr-1">
        {!insight && !loading ? (
          <div className="py-4 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-mint/10 text-accent-mint">
              <BrainCircuit className="h-7 w-7" />
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold text-text-strong">Phân tích cơ hội bán hàng</h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-muted">
              Hệ thống sẽ dùng dữ liệu cơ hội và lịch sử hoạt động bạn được phép truy cập để đánh giá khả năng thắng,
              rủi ro và hành động tiếp theo.
            </p>
            <Button className="mt-6 gap-2" onClick={() => void generate(false)}>
              <Sparkles className="h-4 w-4" />
              Tạo insight
            </Button>
          </div>
        ) : null}

        {loading ? (
          <div className="py-12 text-center">
            <Loading />
            <p className="mt-3 text-sm text-text-muted">Đang phân tích dữ liệu cơ hội...</p>
          </div>
        ) : null}

        {error ? (
          <div className="rounded-lg border border-danger-soft/30 bg-danger-soft/10 p-4 text-sm text-danger-soft">
            {error}
          </div>
        ) : null}

        {insight && !loading ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={insight.source === 'OPENAI' ? 'success' : 'default'}>
                  {insight.source === 'OPENAI' ? `OpenAI · ${insight.model}` : 'Phân tích cục bộ'}
                </Badge>
                <Badge tone={priorityMeta[insight.priority].tone}>{priorityMeta[insight.priority].label}</Badge>
                {insight.cached ? <Badge>Kết quả đã cache</Badge> : null}
              </div>
              <span className="text-xs text-text-muted">
                {new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(
                  new Date(insight.generatedAt),
                )}
              </span>
            </div>

            <section className="rounded-lg border border-surface-line bg-background/60 p-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-text-muted">Khả năng thắng</p>
                  <p className="mt-2 font-display text-4xl font-bold text-text-strong">{insight.winProbability}%</p>
                </div>
                <BrainCircuit className="h-8 w-8 text-accent-mint" />
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-line">
                <div
                  className={`h-full rounded-full ${probabilityTone}`}
                  style={{ width: `${insight.winProbability}%` }}
                />
              </div>
              <p className="mt-4 text-sm leading-6 text-text-strong">{insight.summary}</p>
            </section>

            <section>
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-text-strong">
                <AlertTriangle className="h-5 w-5 text-accent-amber" />
                Rủi ro cần chú ý
              </h3>
              <ul className="mt-3 space-y-2">
                {insight.risks.map((risk) => (
                  <li
                    className="rounded-md border border-surface-line px-4 py-3 text-sm leading-6 text-text-muted"
                    key={risk}
                  >
                    {risk}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-text-strong">
                <CheckCircle2 className="h-5 w-5 text-accent-mint" />
                Hành động đề xuất
              </h3>
              <ol className="mt-3 space-y-3">
                {insight.nextActions.map((action, index) => (
                  <li className="flex gap-3 text-sm leading-6 text-text-strong" key={action}>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-mint/10 font-mono text-xs text-accent-mint">
                      {index + 1}
                    </span>
                    {action}
                  </li>
                ))}
              </ol>
            </section>

            {insight.warning ? (
              <p className="rounded-md border border-accent-amber/30 bg-accent-amber/10 px-4 py-3 text-xs leading-5 text-accent-amber">
                {insight.warning}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-line pt-4">
              <p className="max-w-xs text-xs leading-5 text-text-muted">
                Insight chỉ hỗ trợ quyết định. Sale cần xác minh với dữ liệu và khách hàng thực tế.
              </p>
              <Button className="gap-2" onClick={() => void generate(true)} variant="secondary">
                <RefreshCw className="h-4 w-4" />
                Tạo lại
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
