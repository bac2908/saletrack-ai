import { FileSpreadsheet, ShieldCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import type { TrackRecordStatus } from '@saletrack/contracts';
import { trackRecordsService } from '../../services/trackRecordsService';
import { saveDownloadedFile } from '../../utils/downloadFile';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';

export default function ExportTrackRecordsModal({
  initialSearch,
  onClose,
  open,
}: {
  initialSearch: string;
  onClose: () => void;
  open: boolean;
}) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(initialSearch);
  const [status, setStatus] = useState<TrackRecordStatus | ''>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setSearch(initialSearch);
      setError(null);
    }
  }, [initialSearch, open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dateFrom && dateTo && dateFrom > dateTo) {
      setError('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const file = await trackRecordsService.exportCsv({
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        search,
        status: status || undefined,
      });
      saveDownloadedFile(file);
      onClose();
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : 'Không thể xuất dữ liệu');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal onClose={onClose} open={open} title="Xuất Track Record">
      <div className="mb-5 flex gap-3 rounded-lg border border-accent-mint/25 bg-accent-mint/10 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-mint" />
        <p className="text-sm leading-6 text-text-muted">
          File chỉ chứa dữ liệu bạn được phép truy cập và bao gồm toàn bộ kết quả phù hợp, không giới hạn ở trang hiện
          tại.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          label="Tìm kiếm"
          maxLength={100}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Khách hàng, đại lý hoặc Sale"
          value={search}
        />
        <Select
          label="Trạng thái"
          onChange={(event) => setStatus(event.target.value as TrackRecordStatus | '')}
          options={[
            { label: 'Tất cả trạng thái', value: '' },
            { label: 'Mới', value: 'NEW' },
            { label: 'Đã liên hệ', value: 'CONTACTED' },
            { label: 'Tiềm năng', value: 'POTENTIAL' },
            { label: 'Đã chốt', value: 'CLOSED' },
            { label: 'Thất bại', value: 'LOST' },
          ]}
          value={status}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Từ ngày" onChange={(event) => setDateFrom(event.target.value)} type="date" value={dateFrom} />
          <Input label="Đến ngày" onChange={(event) => setDateTo(event.target.value)} type="date" value={dateTo} />
        </div>
        {error ? <p className="text-sm text-danger-soft">{error}</p> : null}
        <div className="flex justify-end gap-3 pt-2">
          <Button onClick={onClose} type="button" variant="secondary">
            Hủy
          </Button>
          <Button className="gap-2" disabled={submitting} type="submit">
            <FileSpreadsheet className="h-4 w-4" />
            {submitting ? 'Đang tạo file...' : 'Tải CSV'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
