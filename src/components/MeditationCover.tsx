import { useEffect, useRef, useState } from 'react';
import type { MeditationBook } from '../data/meditationsBooks';
import { COVER_RETRY_DELAYS } from '../navigationPrefetch';

type Props = {
  book: Extract<MeditationBook, { isLit: true }>;
  detail?: boolean;
  priority?: boolean;
};

export default function MeditationCover({ book, detail = false, priority = false }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const fallback = attempt > COVER_RETRY_DELAYS.length;

  useEffect(() => {
    // 预渲染图片可能在 React 接管之前就已报错。
    const el = image.current;
    if (el?.complete && !el.naturalWidth) setFailed(true);
  }, [attempt]);

  useEffect(() => {
    if (!failed || fallback) return;
    // 卸载失败的图片，退避后使用同一缓存地址重试两次，最后换用备用图。
    const timer = window.setTimeout(() => {
      setAttempt(attempt + 1);
      setFailed(false);
    }, COVER_RETRY_DELAYS[attempt] ?? 0);
    return () => window.clearTimeout(timer);
  }, [attempt, failed, fallback]);

  const small = fallback ? book.coverSrc : book.thumbnailSrc;
  const large = fallback ? book.thumbnailSrc : book.coverSrc;
  const cover = (
    <img
      ref={image}
      className="med-book__cover-img"
      src={detail ? large : small}
      alt={`《${book.title}》真实封面`}
      width={196}
      height={272}
      loading="eager"
      fetchPriority={priority || detail ? 'high' : 'low'}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );

  return (
    <div className={detail ? 'med-cinema__big-book-frame' : 'med-book__shell'}>
      <span className="med-book__cover-label" aria-hidden="true">{book.title}</span>
      {!failed && (detail ? (
        <picture>
          <source media="(max-width: 767px)" srcSet={small} />
          {cover}
        </picture>
      ) : cover)}
    </div>
  );
}
