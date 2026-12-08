import {ShieldCheck} from 'lucide-react';
import {useLanguage} from '../i18n';

interface CertificationItem {
  id: string;
  name: string;
  subEn: string;
  subVi: string;
  renderEmblem: () => React.ReactNode;
}

const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'brc',
    name: 'BRC Food',
    subEn: 'Audited by SGS · Global Standard',
    subVi: 'Đánh giá bởi SGS · Tiêu chuẩn toàn cầu',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <rect
          x="6"
          y="6"
          width="108"
          height="60"
          rx="10"
          fill="#FFFFFF"
          stroke="#0F4C81"
          strokeWidth="2.5"
        />
        <rect x="12" y="12" width="96" height="16" rx="4" fill="#0F4C81" />
        <text
          x="60"
          y="23"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.8"
        >
          SGS AUDITED
        </text>
        <text
          x="60"
          y="46"
          textAnchor="middle"
          fill="#0F4C81"
          fontSize="16"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          BRCGS
        </text>
        <text
          x="60"
          y="59"
          textAnchor="middle"
          fill="#2E7D32"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="1.1"
        >
          FOOD SAFETY
        </text>
      </svg>
    ),
  },
  {
    id: 'ifs',
    name: 'IFS Food',
    subEn: 'Audited by SGS · European Retail',
    subVi: 'Đánh giá bởi SGS · Chuẩn bán lẻ châu Âu',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <rect
          x="6"
          y="6"
          width="108"
          height="60"
          rx="10"
          fill="#FFFFFF"
          stroke="#B71C1C"
          strokeWidth="2.5"
        />
        <rect x="12" y="12" width="44" height="48" rx="6" fill="#C62828" />
        <text
          x="34"
          y="42"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="17"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          IFS
        </text>
        <text
          x="84"
          y="33"
          textAnchor="middle"
          fill="#1A261B"
          fontSize="13"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          Food
        </text>
        <text
          x="84"
          y="48"
          textAnchor="middle"
          fill="#556457"
          fontSize="8"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.8"
        >
          SGS CERTIFIED
        </text>
      </svg>
    ),
  },
  {
    id: 'iso22000',
    name: 'ISO 22000',
    subEn: 'Food Safety Management System',
    subVi: 'Hệ thống quản lý an toàn thực phẩm',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <circle
          cx="60"
          cy="36"
          r="30"
          fill="#FFFFFF"
          stroke="#1B4D89"
          strokeWidth="2.5"
        />
        <circle
          cx="60"
          cy="36"
          r="24"
          fill="none"
          stroke="#1B4D89"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <text
          x="60"
          y="32"
          textAnchor="middle"
          fill="#1B4D89"
          fontSize="12.5"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          ISO
        </text>
        <text
          x="60"
          y="46"
          textAnchor="middle"
          fill="#2E7D32"
          fontSize="12"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          22000
        </text>
      </svg>
    ),
  },
  {
    id: 'gmp',
    name: 'GMP Certified',
    subEn: 'Good Manufacturing Practice',
    subVi: 'Thực hành sản xuất tốt',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <circle
          cx="60"
          cy="36"
          r="30"
          fill="#F4F9EC"
          stroke="#315C32"
          strokeWidth="2.5"
        />
        <path
          d="M36 36 A24 24 0 0 1 84 36"
          fill="none"
          stroke="#8DBF45"
          strokeWidth="2"
        />
        <text
          x="60"
          y="37"
          textAnchor="middle"
          fill="#315C32"
          fontSize="16"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          GMP
        </text>
        <text
          x="60"
          y="50"
          textAnchor="middle"
          fill="#4E664F"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.8"
        >
          CERTIFIED
        </text>
      </svg>
    ),
  },
  {
    id: 'haccp',
    name: 'HACCP',
    subEn: 'Hazard Analysis Critical Control',
    subVi: 'Kiểm soát mối nguy an toàn thực phẩm',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <polygon
          points="60,5 110,20 100,56 60,67 20,56 10,20"
          fill="#FFFFFF"
          stroke="#2E6B34"
          strokeWidth="2.5"
        />
        <text
          x="60"
          y="36"
          textAnchor="middle"
          fill="#2E6B34"
          fontSize="14.5"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="0.6"
        >
          HACCP
        </text>
        <text
          x="60"
          y="50"
          textAnchor="middle"
          fill="#556457"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.7"
        >
          FOOD SAFETY
        </text>
      </svg>
    ),
  },
  {
    id: 'kosher',
    name: 'Kosher',
    subEn: 'Kosher Certified Production',
    subVi: 'Chứng nhận tiêu chuẩn Kosher',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <circle
          cx="60"
          cy="36"
          r="30"
          fill="#FFFFFF"
          stroke="#1D3557"
          strokeWidth="2.5"
        />
        <circle
          cx="60"
          cy="36"
          r="23"
          fill="none"
          stroke="#1D3557"
          strokeWidth="1.2"
        />
        <text
          x="60"
          y="35"
          textAnchor="middle"
          fill="#1D3557"
          fontSize="16"
          fontWeight="800"
          fontFamily="serif"
        >
          K
        </text>
        <text
          x="60"
          y="50"
          textAnchor="middle"
          fill="#1D3557"
          fontSize="8"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="1.2"
        >
          KOSHER
        </text>
      </svg>
    ),
  },
  {
    id: 'fda',
    name: 'FDA Registered',
    subEn: 'USA Market Registration',
    subVi: 'Đăng ký xuất khẩu thị trường Hoa Kỳ',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <rect
          x="8"
          y="10"
          width="104"
          height="52"
          rx="8"
          fill="#0B2E59"
        />
        <text
          x="60"
          y="40"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="22"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="2"
        >
          FDA
        </text>
        <text
          x="60"
          y="54"
          textAnchor="middle"
          fill="#A7D65E"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          U.S. REGISTERED
        </text>
      </svg>
    ),
  },
  {
    id: 'smeta',
    name: 'SMETA',
    subEn: 'Sedex 4-Pillar Ethical Audit',
    subVi: 'Kiểm toán đạo đức 4 trụ cột Sedex',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <rect
          x="6"
          y="6"
          width="108"
          height="60"
          rx="10"
          fill="#FFFFFF"
          stroke="#4A2C7A"
          strokeWidth="2.5"
        />
        <text
          x="60"
          y="36"
          textAnchor="middle"
          fill="#4A2C7A"
          fontSize="16"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="1.2"
        >
          SMETA
        </text>
        <text
          x="60"
          y="51"
          textAnchor="middle"
          fill="#556457"
          fontSize="8"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.8"
        >
          4 PILLARS · SEDEX
        </text>
      </svg>
    ),
  },
  {
    id: 'halal',
    name: 'Halal',
    subEn: 'Certified Halal Compliance',
    subVi: 'Chứng nhận tiêu chuẩn Halal',
    renderEmblem: () => (
      <svg viewBox="0 0 120 72" className="w-24 h-14" aria-hidden="true">
        <circle
          cx="60"
          cy="36"
          r="30"
          fill="#FFFFFF"
          stroke="#0D6E4E"
          strokeWidth="2.5"
        />
        <circle
          cx="60"
          cy="36"
          r="24"
          fill="#F0FAF6"
          stroke="#0D6E4E"
          strokeWidth="1"
        />
        <text
          x="60"
          y="35"
          textAnchor="middle"
          fill="#0D6E4E"
          fontSize="14"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="1"
        >
          HALAL
        </text>
        <text
          x="60"
          y="49"
          textAnchor="middle"
          fill="#0D6E4E"
          fontSize="8"
          fontWeight="700"
          fontFamily="sans-serif"
          letterSpacing="0.6"
        >
          CERTIFIED
        </text>
      </svg>
    ),
  },
];

export function CertificationsSection() {
  const {lang} = useLanguage();

  return (
    <section
      id="certifications"
      className="py-16 lg:py-20 bg-[#FAF9F4] border-t border-[#E7EBE0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Certifications Heading & Grid */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#315C32]">
            <ShieldCheck className="w-4 h-4 text-[#8DBF45]" aria-hidden="true" />
            <span>
              {lang === 'en' ? 'QUALITY STANDARDS' : 'TIÊU CHUẨN CHẤT LƯỢNG'}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A261B]">
            {lang === 'en'
              ? 'Certifications'
              : 'Chứng nhận chất lượng'}
          </h2>
          <p className="text-sm sm:text-base text-[#526054] leading-relaxed">
            {lang === 'en'
              ? 'Our factory has achieved the following certifications: BRC (SGS), IFS (SGS), HACCP, ISO 22000, GMP, Kosher, SMETA (4 pillars), Halal, and FDA registration for the USA market. These are essential certifications that enable us to supply products to different markets worldwide.'
              : 'Nhà máy của chúng tôi đã đạt các chứng nhận: BRC (SGS), IFS (SGS), HACCP, ISO 22000, GMP, Kosher, SMETA (4 trụ cột), Halal và đăng ký FDA cho thị trường Hoa Kỳ. Đây là những chứng nhận thiết yếu giúp chúng tôi cung ứng sản phẩm tới các thị trường trên toàn thế giới.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.id}
              className="bg-white border border-[#E5E9DF] hover:border-[#B6C99B] rounded-xl p-5 flex flex-col items-center text-center transition-colors"
            >
              <div className="mb-3 flex items-center justify-center">
                {cert.renderEmblem()}
              </div>
              <div className="text-sm font-bold text-[#1A261B]">
                {cert.name}
              </div>
              <div className="text-xs text-[#5E6E60] mt-1 leading-snug">
                {lang === 'en' ? cert.subEn : cert.subVi}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
