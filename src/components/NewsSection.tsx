import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  Pencil,
  Pin,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLanguage} from '../i18n';
import type {NewsArticle, NewsCategory} from '../types';
import {ProductVisual} from './ProductVisual';

interface NewsSectionProps {
  articles: NewsArticle[];
  loading: boolean;
  canManage?: boolean;
  onManageNews?: () => void;
}

const CATEGORY_EN: Record<NewsCategory, string> = {
  'Tin công ty': 'Company News',
  'Sản phẩm mới': 'New Products',
  'Nghiên cứu & Phát triển': 'Research & Development',
  'Hợp tác & Sự kiện': 'Partnerships & Events',
  'Nguồn nguyên liệu': 'Raw Material Sourcing',
};

function formatDisplayDate(dateStr: string, lang: 'vi' | 'en'): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function NewsSection({
  articles,
  loading,
  canManage = false,
  onManageNews,
}: NewsSectionProps) {
  const {lang} = useLanguage();
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(
    null,
  );
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!selectedArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedArticle(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedArticle]);

  const visibleArticles = showAll ? articles : articles.slice(0, 6);

  const getTitle = (a: NewsArticle) =>
    lang === 'en' && a.titleEn.trim() ? a.titleEn : a.title;
  const getSummary = (a: NewsArticle) =>
    lang === 'en' && a.summaryEn.trim() ? a.summaryEn : a.summary;
  const getContent = (a: NewsArticle) =>
    lang === 'en' && a.contentEn.trim() ? a.contentEn : a.content;
  const getCategory = (cat: NewsCategory) =>
    lang === 'en' ? CATEGORY_EN[cat] || cat : cat;

  const selectedIndex = selectedArticle
    ? articles.findIndex((a) => a.id === selectedArticle.id)
    : -1;

  return (
    <section
      id="tin-tuc"
      className="py-16 lg:py-20 bg-[#FAF9F4] border-t border-[#E7EBE0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#315C32]">
              <Newspaper className="w-4 h-4 text-[#8DBF45]" aria-hidden="true" />
              <span>
                {lang === 'en'
                  ? 'LATEST UPDATES'
                  : 'CẬP NHẬT TỪ LÊ TRUNG THIÊN'}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B]">
              {lang === 'en'
                ? 'News, Research & Company Activities'
                : 'Tin tức & Hoạt động nổi bật'}
            </h2>
            <p className="text-sm sm:text-base text-[#556457] leading-relaxed">
              {lang === 'en'
                ? 'Follow our latest soft-dried fruit releases, food technology research, and sustainable agricultural sourcing stories. Click any article to read in full.'
                : 'Cập nhật những thông tin mới nhất về sản phẩm, nghiên cứu công nghệ thực phẩm và vùng nguyên liệu trái cây tươi. Bấm vào từng bài viết để xem nội dung chi tiết ngay trên trang đầu.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {canManage && onManageNews && (
              <button
                type="button"
                onClick={onManageNews}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#315C32] bg-white border border-[#CFD9C0] hover:bg-[#F2F7EA] rounded-xl transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {lang === 'en'
                    ? 'Update News'
                    : 'Cập nhật / Đăng tin mới'}
                </span>
              </button>
            )}
            {articles.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="px-4 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-xl transition-colors cursor-pointer"
              >
                {showAll
                  ? lang === 'en'
                    ? 'Show Fewer'
                    : 'Thu gọn'
                  : lang === 'en'
                    ? `View All (${articles.length})`
                    : `Xem tất cả (${articles.length})`}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white border border-[#E5E8E0] rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-[#EEF1E8]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-28 bg-[#EEF1E8] rounded" />
                  <div className="h-5 w-full bg-[#EEF1E8] rounded" />
                  <div className="h-4 w-4/5 bg-[#EEF1E8] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="bg-white border border-[#E5E8E0] rounded-2xl p-10 text-center text-sm text-[#5E6E60]">
            {lang === 'en'
              ? 'New updates and announcements will be published here soon.'
              : 'Các tin tức và hoạt động mới sẽ sớm được cập nhật tại đây.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleArticles.map((article) => (
              <article
                key={article.id}
                className="group bg-white border border-[#E5E8E0] hover:border-[#B6C99B] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setSelectedArticle(article)}
                  className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8DBF45]"
                >
                  <div className="w-full aspect-[16/10] bg-[#F7F8F4] border-b border-[#EEF0EA] overflow-hidden relative">
                    <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]">
                      <ProductVisual
                        imageUrl={article.imageUrl}
                        alt={getTitle(article)}
                      />
                    </div>
                    {article.isPinned && (
                      <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#A7D65E] text-[#1A261B] rounded-md shadow-xs">
                        <Pin className="w-3 h-3" aria-hidden="true" />
                        <span>
                          {lang === 'en' ? 'Featured' : 'Tin nổi bật'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4 w-full">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5E6E60]">
                        <span className="font-semibold text-[#315C32]">
                          {getCategory(article.category)}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          {formatDisplayDate(article.publishedDate, lang)}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#1A261B] group-hover:text-[#315C32] transition-colors leading-snug line-clamp-2">
                        {getTitle(article)}
                      </h3>

                      <p className="text-sm text-[#556457] leading-relaxed line-clamp-3">
                        {getSummary(article)}
                      </p>
                    </div>

                    <div className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#315C32]">
                      <span>
                        {lang === 'en' ? 'Read full article' : 'Đọc chi tiết'}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Article Reader Modal (Opens directly on the Home Page) */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E2E6DA] w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs border-b border-[#E5E8E0] px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6E60]">
                <span className="font-semibold text-[#315C32]">
                  {getCategory(selectedArticle.category)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  {formatDisplayDate(selectedArticle.publishedDate, lang)}
                </span>
                {selectedArticle.authorName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{selectedArticle.authorName}</span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                aria-label={lang === 'en' ? 'Close article' : 'Đóng bài viết'}
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] hover:bg-[#F3F5EE] rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <h2
                id="news-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B] leading-tight"
              >
                {getTitle(selectedArticle)}
              </h2>

              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E5E8E0] bg-[#F7F8F4]">
                <ProductVisual
                  imageUrl={selectedArticle.imageUrl}
                  alt={getTitle(selectedArticle)}
                />
              </div>

              <p className="text-base font-medium text-[#315C32] bg-[#F7F9F4] border border-[#E2E9D7] px-4 py-3.5 rounded-xl leading-relaxed">
                {getSummary(selectedArticle)}
              </p>

              <div className="space-y-4 text-sm sm:text-[15px] text-[#354437] leading-relaxed">
                {getContent(selectedArticle)
                  .split(/\n+/)
                  .map((para) => para.trim())
                  .filter(Boolean)
                  .map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
              </div>

              {articles.length > 1 && (
                <div className="pt-6 border-t border-[#E5E8E0] flex items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={selectedIndex <= 0}
                    onClick={() => {
                      if (selectedIndex > 0) {
                        setSelectedArticle(articles[selectedIndex - 1]);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{lang === 'en' ? 'Previous' : 'Tin trước'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      selectedIndex === -1 || selectedIndex >= articles.length - 1
                    }
                    onClick={() => {
                      if (
                        selectedIndex !== -1 &&
                        selectedIndex < articles.length - 1
                      ) {
                        setSelectedArticle(articles[selectedIndex + 1]);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span>{lang === 'en' ? 'Next' : 'Tin tiếp theo'}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
