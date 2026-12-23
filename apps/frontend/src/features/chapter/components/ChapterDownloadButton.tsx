'use client';

import CircularButton from '@/components/ui/buttons/CircularButton';
import { API_BASE } from '@/config/api';
import { FaDownload } from 'react-icons/fa';
import { Chapter } from '../types/chapter';
import toast from 'react-hot-toast';

// TODO: test the download chapter functionality after the backend is ready for it. (add the chapter folder to the public/img/manga folder and test the download button)

export const ChapterDownloadButton = ({ chapter }: { chapter: Chapter }) => {
  const handleDownload = async () => {
    try {
      const res = await fetch(`${API_BASE}/chapters/${chapter.id}/download`);

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        toast.error(body?.message ?? 'تعذر تنزيل الفصل');
        return;
      }

      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `${chapter.slug}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch {
      // network failure, or the download was cut off
      toast.error('تعذر تنزيل الفصل');
    }
  };

  return (
    <CircularButton
      hoverStyle="hover:bg-surface-2"
      title="تنزيل الفصل"
      onClick={handleDownload}
    >
      <FaDownload className="text-lg" />
    </CircularButton>
  );
};
