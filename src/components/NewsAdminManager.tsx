import {
  Eye,
  EyeOff,
  Newspaper,
  Pencil,
  Pin,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {compressImageFileToDataUrl, SEED_NEWS} from '../data/seedData';
import {useLanguage} from '../i18n';
import {
  deleteNewsArticleById,
  saveNewsArticle,
  subscribeInternalNews,
  toggleNewsPublished,
} from '../services/firestoreStore';
import type {NewsArticle, NewsCategory, PublicUser} from '../types';
import {ProductVisual} from './ProductVisual';

interface NewsAdminManagerProps {
  currentUser: PublicUser;
  onJumpToHomeNews?: () => void;
}

const NEWS_CATEGORIES: Array<{
  value: NewsCategory;
  vi: string;
  en: string;
}> = [
  {value: 'Tin công ty', vi: 'Tin công ty', en: 'Company News'},
  {value: 'Sản phẩm mới', vi: 'Sản phẩm mới', en: 'New Products'},
  {
    value: 'Nghiên cứu & Phát triển',
    vi: 'Nghiên cứu & Phát triển',
    en: 'Research & Development',
  },
  {
    value: 'Hợp tác & Sự kiện',
    vi: 'Hợp tác & Sự kiện',
    en: 'Partnerships & Events',
  },
  {
    value: 'Nguồn nguyên liệu',
    vi: 'Nguồn nguyên liệu',
    en: 'Raw Material Sourcing',
  },
];

const DEFAULT_NEWS_IMAGE =
  '/src/assets/images/about_factory_production_1796193457663.jpg';

const PRESET_NEWS_IMAGES: Array<{labelVi: string; labelEn: string; url: string}> =
  [
    {
      labelVi: 'Nhà máy & Sản xuất',
      labelEn: 'Factory & Production',
      url: '/src/assets/images/about_factory_production_1796193457663.jpg',
    },
    {
      labelVi: 'Trái cây nhiệt đới',
      labelEn: 'Tropical Fruits',
      url: '/src/assets/images/hero_le_trung_thien_1796193456495.jpg',
    },
    {
      labelVi: 'Xoài sấy dẻo',
      labelEn: 'Soft-Dried Mango',
      url: '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
    },
    {
      labelVi: 'Thanh long sấy dẻo',
      labelEn: 'Soft-Dried Dragon Fruit',
      url: '/src/assets/images/product_thanh_long_say_deo_1796193456071.jpg',
    },
  ];

interface NewsFormState {
  title: string;
  titleEn: string;
  category: NewsCategory;
  summary: string;
  summaryEn: string;
  content: string;
  contentEn: string;
  imageUrl: string;
  isPublished: boolean;
  isPinned: boolean;
  publishedDate: string;
  authorName: string;
}

function createEmptyForm(authorName: string): NewsFormState {
  return {
    title: '',
    titleEn: '',
    category: 'Tin công ty',
    summary: '',
    summaryEn: '',
    content: '',
    contentEn: '',
    imageUrl: DEFAULT_NEWS_IMAGE,
    isPublished: true,
    isPinned: false,
    publishedDate: new Date().toISOString().slice(0, 10),
    authorName: authorName || 'Lê Trung Thiên Co., Ltd.',
  };
}

export function NewsAdminManager({
  currentUser,
  onJumpToHomeNews,
}: NewsAdminManagerProps) {
  const {lang} = useLanguage();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissionWarning, setPermissionWarning] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<NewsFormState>(() =>
    createEmptyForm(currentUser.displayName),
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [seedingSamples, setSeedingSamples] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setPermissionWarning(false);
    const unsub = subscribeInternalNews(
      (list) => {
        setArticles(list);
        setLoading(false);
      },
      () => {
        setPermissionWarning(true);
        setLoading(false);
      },
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const openCreate = () => {
    setEditingId(null);
    setForm(createEmptyForm(currentUser.displayName));
    setError('');
    setModalOpen(true);
  };

  const openEdit = (article: NewsArticle) => {
    setEditingId(article.id);
    setForm({
      title: article.title,
      titleEn: article.titleEn,
      category: article.category,
      summary: article.summary,
      summaryEn: article.summaryEn,
      content: article.content,
      contentEn: article.contentEn,
      imageUrl: article.imageUrl,
      isPublished: article.isPublished,
      isPinned: article.isPinned,
      publishedDate: article.publishedDate || new Date().toISOString().slice(0, 10),
      authorName: article.authorName || currentUser.displayName,
    });
    setError('');
    setModalOpen(true);
  };

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError(
        lang === 'en'
          ? 'Only JPG, PNG, or WebP images are supported.'
          : 'Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.',
      );
      return;
    }
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setForm((prev) => ({...prev, imageUrl: compressed}));
      setError('');
    } catch {
      setError(
        lang === 'en'
          ? 'Unable to process the selected image.'
          : 'Không thể xử lý tệp ảnh đã chọn.',
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter an article title.'
          : 'Vui lòng nhập tiêu đề bài viết.',
      );
      return;
    }
    if (!form.summary.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter a short summary.'
          : 'Vui lòng nhập tóm tắt ngắn cho bài viết.',
      );
      return;
    }
    if (!form.content.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter the article content.'
          : 'Vui lòng nhập nội dung chi tiết bài viết.',
      );
      return;
    }

    setSaving(true);
    try {
      await saveNewsArticle(
        {
          title: form.title,
          titleEn: form.titleEn,
          category: form.category,
          summary: form.summary,
          summaryEn: form.summaryEn,
          content: form.content,
          contentEn: form.contentEn,
          imageUrl: form.imageUrl,
          isPublished: form.isPublished,
          isPinned: form.isPinned,
          publishedDate: form.publishedDate,
          authorName: form.authorName,
        },
        editingId,
        currentUser,
      );
      setModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('permission')) {
        setError(
          lang === 'en'
            ? 'Firestore permission denied. Please publish the updated firestore.rules in Firebase Console.'
            : 'Chưa có quyền ghi vào collection "news" trên Firestore. Vui lòng cập nhật (Publish) file firestore.rules trong Firebase Console.',
        );
      } else {
        setError(
          lang === 'en'
            ? 'Could not save the news article to the database.'
            : 'Không thể lưu bài viết lên cơ sở dữ liệu.',
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSeedSamples = async () => {
    setSeedingSamples(true);
    setError('');
    try {
      for (const sample of SEED_NEWS) {
        await saveNewsArticle(
          {
            title: sample.title,
            titleEn: sample.titleEn,
            category: sample.category,
            summary: sample.summary,
            summaryEn: sample.summaryEn,
            content: sample.content,
            contentEn: sample.contentEn,
            imageUrl: sample.imageUrl,
            isPublished: sample.isPublished,
            isPinned: sample.isPinned,
            publishedDate: sample.publishedDate,
            authorName: sample.authorName,
          },
          null,
          currentUser,
        );
      }
    } catch {
      setPermissionWarning(true);
    } finally {
      setSeedingSamples(false);
    }
  };

  const handleTogglePublish = async (article: NewsArticle) => {
    await toggleNewsPublished(article.id, !article.isPublished);
  };

  const handleDelete = async (id: string) => {
    await deleteNewsArticleById(id);
    setConfirmDeleteId(null);
  };

  const translateCat = (cat: NewsCategory) => {
    const found = NEWS_CATEGORIES.find((c) => c.value === cat);
    if (!found) return cat;
    return lang === 'en' ? found.en : found.vi;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1A261B]">
            {lang === 'en'
              ? 'Home Page News & Updates'
              : 'Quản lý Tin tức & Hoạt động Trang đầu'}
          </h2>
          <p className="text-sm text-[#556457] mt-1">
            {lang === 'en'
              ? 'Publish announcements, R&D milestones, and sourcing updates directly to the bottom section of the Home page.'
              : 'Đăng tải thông báo, tin nghiên cứu và hoạt động mới. Các bài viết đã bật "Hiển thị trên trang đầu" sẽ xuất hiện ngay tại phần Tin tức cuối trang chủ.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onJumpToHomeNews && (
            <button
              type="button"
              onClick={onJumpToHomeNews}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-lg whitespace-nowrap cursor-pointer"
            >
              <Newspaper className="w-4 h-4" aria-hidden="true" />
              <span>
                {lang === 'en' ? 'View on Home Page' : 'Xem ngoài Trang đầu'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>
              {lang === 'en' ? 'Publish New Article' : 'Đăng tin tức mới'}
            </span>
          </button>
        </div>
      </div>

      {permissionWarning && (
        <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
          {lang === 'en'
            ? 'Note: Firestore returned a permission error for the "news" collection. Please publish the updated firestore.rules in your Firebase Console to enable live cloud saving.'
            : 'Lưu ý: Cơ sở dữ liệu Firestore chưa kích hoạt rule cho collection "news". Vui lòng cập nhật (Publish) nội dung file firestore.rules lên Firebase Console để lưu và đồng bộ tin tức.'}
        </div>
      )}

      {loading ? (
        <div className="p-10 bg-white border border-[#E5E8E0] rounded-xl text-center text-sm text-[#5E6E60]">
          {lang === 'en'
            ? 'Loading news articles...'
            : 'Đang tải danh sách tin tức...'}
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-white border border-[#E5E8E0] rounded-xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#F2F7EA] text-[#315C32] flex items-center justify-center mx-auto">
            <Newspaper className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-bold text-[#1A261B]">
              {lang === 'en'
                ? 'No custom news articles in cloud storage yet'
                : 'Chưa có bài viết tin tức nào được lưu trên đám mây'}
            </h3>
            <p className="text-sm text-[#556457]">
              {lang === 'en'
                ? 'The Home page currently displays 2 starter articles. Create your own article or import the starter articles to customize them.'
                : 'Trang chủ hiện đang hiển thị 2 bài viết mẫu. Bạn có thể đăng bài mới ngay hoặc lưu 2 bài mẫu lên đám mây để chỉnh sửa trực tiếp.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>
                {lang === 'en' ? 'Create First Article' : 'Tạo bài viết đầu tiên'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleSeedSamples}
              disabled={seedingSamples}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#315C32] bg-[#F2F7EA] hover:bg-[#E4EED6] border border-[#CFE0B8] rounded-lg cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>
                {seedingSamples
                  ? lang === 'en'
                    ? 'Saving...'
                    : 'Đang lưu...'
                  : lang === 'en'
                    ? 'Load 2 Starter Articles'
                    : 'Tải 2 bài mẫu để chỉnh sửa'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((article) => (
            <div
              key={article.id}
              className="bg-white border border-[#E5E8E0] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/9] bg-[#F7F8F4] border-b border-[#E5E8E0] relative">
                <ProductVisual
                  imageUrl={article.imageUrl}
                  alt={article.title}
                />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 text-[11px] font-semibold rounded-md ${
                      article.isPublished
                        ? 'bg-[#315C32] text-white'
                        : 'bg-[#1A261B]/80 text-white'
                    }`}
                  >
                    {article.isPublished
                      ? lang === 'en'
                        ? 'Published'
                        : 'Đang hiển thị'
                      : lang === 'en'
                        ? 'Draft'
                        : 'Bản nháp'}
                  </span>
                  {article.isPinned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#A7D65E] text-[#1A261B] rounded-md">
                      <Pin className="w-3 h-3" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Pinned' : 'Ghim'}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5E6E60]">
                    <span className="font-medium text-[#315C32]">
                      {translateCat(article.category)}
                    </span>
                    <span className="tabular-nums">{article.publishedDate}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#1A261B] line-clamp-2">
                    {lang === 'en' && article.titleEn
                      ? article.titleEn
                      : article.title}
                  </h3>
                  <p className="text-xs text-[#556457] line-clamp-2 leading-relaxed">
                    {lang === 'en' && article.summaryEn
                      ? article.summaryEn
                      : article.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EEF0EA] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(article)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#475548] hover:text-[#1A261B] hover:bg-[#F3F5EE] rounded-md cursor-pointer"
                  >
                    {article.isPublished ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{lang === 'en' ? 'Hide' : 'Ẩn tin'}</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{lang === 'en' ? 'Publish' : 'Đăng tin'}</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(article)}
                      aria-label={
                        lang === 'en' ? 'Edit article' : 'Sửa bài viết'
                      }
                      className="p-2 text-[#475548] hover:text-[#315C32] hover:bg-[#F2F7EA] rounded-md cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === article.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(article.id)}
                          className="px-2 py-1 text-xs font-semibold text-white bg-[#B91C1C] rounded cursor-pointer"
                        >
                          {lang === 'en' ? 'Delete' : 'Xóa'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-xs text-[#556457] hover:bg-[#F3F5EE] rounded cursor-pointer"
                        >
                          {lang === 'en' ? 'Cancel' : 'Hủy'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(article.id)}
                        aria-label={
                          lang === 'en' ? 'Delete article' : 'Xóa bài viết'
                        }
                        className="p-2 text-[#475548] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit News Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#E2E6DA] w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white border-b border-[#E5E8E0] px-6 py-4 flex items-center justify-between z-10">
              <h3 className="font-display text-xl font-bold text-[#1A261B]">
                {editingId
                  ? lang === 'en'
                    ? 'Edit News Article'
                    : 'Chỉnh sửa bài viết tin tức'
                  : lang === 'en'
                    ? 'Publish News Article'
                    : 'Đăng bài viết tin tức mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={lang === 'en' ? 'Close' : 'Đóng'}
                className="p-2 text-[#5E6E60] hover:text-[#1A261B] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en'
                      ? 'Headline (Vietnamese) *'
                      : 'Tiêu đề bài viết (Tiếng Việt) *'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={form.title}
                    onChange={(e) => setForm({...form, title: e.target.value})}
                    placeholder="VD: Ra mắt dòng Xoài sấy dẻo vụ mới 2026"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en'
                      ? 'Headline (English - Optional)'
                      : 'Tiêu đề Tiếng Anh (Tùy chọn)'}
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={form.titleEn}
                    onChange={(e) =>
                      setForm({...form, titleEn: e.target.value})
                    }
                    placeholder="Optional English headline for EN mode"
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en' ? 'Category' : 'Chuyên mục'}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as NewsCategory,
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg bg-white"
                  >
                    {NEWS_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {lang === 'en' ? cat.en : cat.vi}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en' ? 'Publish Date' : 'Ngày đăng'}
                  </label>
                  <input
                    type="date"
                    maxLength={30}
                    value={form.publishedDate}
                    onChange={(e) =>
                      setForm({...form, publishedDate: e.target.value})
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en' ? 'Author' : 'Người đăng / Nguồn'}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={form.authorName}
                    onChange={(e) =>
                      setForm({...form, authorName: e.target.value})
                    }
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en'
                      ? 'Short Summary (Vietnamese) *'
                      : 'Tóm tắt hiển thị trang đầu (Tiếng Việt) *'}
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={500}
                    value={form.summary}
                    onChange={(e) =>
                      setForm({...form, summary: e.target.value})
                    }
                    placeholder="Mô tả ngắn gọn 1–2 câu thu hút người đọc..."
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334134] mb-1">
                    {lang === 'en'
                      ? 'Short Summary (English - Optional)'
                      : 'Tóm tắt Tiếng Anh (Tùy chọn)'}
                  </label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={form.summaryEn}
                    onChange={(e) =>
                      setForm({...form, summaryEn: e.target.value})
                    }
                    placeholder="Optional short summary for English visitors..."
                    className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  {lang === 'en'
                    ? 'Full Article Content (Vietnamese) *'
                    : 'Nội dung chi tiết bài viết (Tiếng Việt) *'}
                </label>
                <textarea
                  rows={5}
                  required
                  maxLength={5000}
                  value={form.content}
                  onChange={(e) => setForm({...form, content: e.target.value})}
                  placeholder="Nhập nội dung đầy đủ bài viết. Xuống dòng để tách đoạn rõ ràng..."
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334134] mb-1">
                  {lang === 'en'
                    ? 'Full Article Content (English - Optional)'
                    : 'Nội dung chi tiết Tiếng Anh (Tùy chọn)'}
                </label>
                <textarea
                  rows={4}
                  maxLength={5000}
                  value={form.contentEn}
                  onChange={(e) =>
                    setForm({...form, contentEn: e.target.value})
                  }
                  placeholder="Optional English article body..."
                  className="w-full px-3 py-2 text-sm border border-[#D8DFCE] rounded-lg"
                />
              </div>

              {/* Image Picker & Upload */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-[#334134]">
                  {lang === 'en' ? 'Cover Image' : 'Hình ảnh bài viết'}
                </label>
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-full sm:w-44 aspect-[16/9] rounded-lg overflow-hidden border border-[#D8DFCE] bg-[#F7F8F4] shrink-0">
                    <ProductVisual
                      imageUrl={form.imageUrl}
                      alt={form.title || 'News preview'}
                    />
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#315C32] bg-[#F2F7EA] border border-[#CFE0B8] rounded-lg cursor-pointer hover:bg-[#E4EED6]">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {lang === 'en' ? 'Upload Photo' : 'Tải ảnh từ máy'}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageFile}
                          className="hidden"
                        />
                      </label>
                      {PRESET_NEWS_IMAGES.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() =>
                            setForm({...form, imageUrl: preset.url})
                          }
                          className={`px-2.5 py-1.5 text-[11px] font-medium rounded-lg border cursor-pointer ${
                            form.imageUrl === preset.url
                              ? 'bg-[#315C32] text-white border-[#315C32]'
                              : 'bg-white text-[#475548] border-[#D8DFCE] hover:bg-[#F7F9F4]'
                          }`}
                        >
                          {lang === 'en' ? preset.labelEn : preset.labelVi}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={
                        form.imageUrl.startsWith('data:image')
                          ? ''
                          : form.imageUrl
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,
                          imageUrl: e.target.value || DEFAULT_NEWS_IMAGE,
                        })
                      }
                      placeholder={
                        lang === 'en'
                          ? 'Or paste https:// image URL...'
                          : 'Hoặc dán đường dẫn ảnh https://...'
                      }
                      className="w-full px-3 py-1.5 text-xs border border-[#D8DFCE] rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#1A261B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm({...form, isPublished: e.target.checked})
                    }
                    className="w-4 h-4 accent-[#315C32]"
                  />
                  <span>
                    {lang === 'en'
                      ? 'Publish on Home Page immediately'
                      : 'Hiển thị ngay trên trang đầu'}
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-[#1A261B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPinned}
                    onChange={(e) =>
                      setForm({...form, isPinned: e.target.checked})
                    }
                    className="w-4 h-4 accent-[#315C32]"
                  />
                  <span>
                    {lang === 'en'
                      ? 'Pin as Featured Update'
                      : 'Ghim tin nổi bật lên đầu'}
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#E5E8E0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#556457] hover:bg-[#F3F5EE] rounded-lg cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'Hủy'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {saving
                    ? lang === 'en'
                      ? 'Saving...'
                      : 'Đang lưu...'
                    : editingId
                      ? lang === 'en'
                        ? 'Save Changes'
                        : 'Lưu thay đổi'
                      : lang === 'en'
                        ? 'Publish Article'
                        : 'Đăng bài viết'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
