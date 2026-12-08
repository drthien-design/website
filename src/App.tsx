import {onAuthStateChanged, signOut} from 'firebase/auth';
import {ArrowRight, ChevronLeft, ChevronRight, Leaf} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {AboutPage} from './components/AboutPage';
import {CertificationsSection} from './components/CertificationsSection';
import {ContactPage} from './components/ContactPage';
import {Footer} from './components/Footer';
import {InternalPortal} from './components/InternalPortal';
import {Navbar} from './components/Navbar';
import type {PageRoute} from './components/Navbar';
import {NewsSection} from './components/NewsSection';
import {PartnersPage} from './components/PartnersPage';
import {ProductDetailPage} from './components/ProductDetailPage';
import {SmartProductSearch} from './components/SmartProductSearch';
import {DEFAULT_COMPANY, SEED_NEWS} from './data/seedData';
import {auth} from './firebase';
import {getLocalizedCompany, useLanguage} from './i18n';
import {
  ensureInitialFirestoreSeed,
  resolvePortalUser,
  subscribeInternalProductPrices,
  subscribePublicCompany,
  subscribePublicNews,
  subscribePublicProducts,
  userCanAccessModule,
  type ProductPriceRecord,
} from './services/firestoreStore';
import type {CompanyInfo, NewsArticle, Product, PublicUser} from './types';

export default function App() {
  const {lang} = useLanguage();
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [publicProducts, setPublicProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [company, setCompany] = useState<CompanyInfo>(DEFAULT_COMPANY);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const displayCompany = useMemo(
    () => getLocalizedCompany(company, lang),
    [company, lang],
  );

  const [quoteProduct, setQuoteProduct] = useState('');
  const [quoteMessage, setQuoteMessage] = useState('');
  const [publicNews, setPublicNews] = useState<NewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [portalRequestedTab, setPortalRequestedTab] = useState<
    'suppliers' | 'products' | 'news' | null
  >(null);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);

  // Firebase Auth & Internal Prices State
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [unauthorizedEmail, setUnauthorizedEmail] = useState<string | null>(null);
  const [internalPrices, setInternalPrices] = useState<
    Record<string, ProductPriceRecord>
  >({});

  // Public real-time Firestore listeners (Company, Public Catalog, & Published News)
  useEffect(() => {
    const unsubCompany = subscribePublicCompany((nextCompany) => {
      setCompany(nextCompany);
    });
    const unsubProducts = subscribePublicProducts((items) => {
      setPublicProducts(items);
      setProductsLoading(false);
    });
    const unsubNews = subscribePublicNews(
      (items) => {
        setPublicNews(items.length > 0 ? items : SEED_NEWS);
        setNewsLoading(false);
      },
      () => {
        setPublicNews(SEED_NEWS);
        setNewsLoading(false);
      },
    );
    return () => {
      unsubCompany();
      unsubProducts();
      unsubNews();
    };
  }, []);

  // Firebase Auth state persistence across reloads & devices
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setUnauthorizedEmail(null);
        setInternalPrices({});
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      try {
        const portalUser = await resolvePortalUser(fbUser);
        if (!portalUser) {
          setCurrentUser(null);
          setUnauthorizedEmail(fbUser.email || 'Tài khoản Google');
          setInternalPrices({});
        } else {
          setUnauthorizedEmail(null);
          setCurrentUser(portalUser);
          await ensureInitialFirestoreSeed(portalUser);
        }
      } catch (err) {
        console.error('Auth resolution failed:', err);
        setCurrentUser(null);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsubAuth();
  }, []);

  // Internal confidential prices listener (active only when authorized for products or costing)
  useEffect(() => {
    const canViewPrices =
      userCanAccessModule(currentUser, 'products') ||
      userCanAccessModule(currentUser, 'costing');
    if (!currentUser || !canViewPrices) {
      setInternalPrices({});
      return;
    }
    const unsubPrices = subscribeInternalProductPrices((priceMap) => {
      setInternalPrices(priceMap);
    });
    return () => unsubPrices();
  }, [currentUser]);

  // Merge internal prices only for authenticated portal components
  const internalProducts = useMemo(() => {
    return publicProducts.map((p) => {
      const rec = internalPrices[p.id];
      return rec
        ? {...p, priceVnd: rec.priceVnd, priceUnit: rec.priceUnit || p.priceUnit}
        : p;
    });
  }, [publicProducts, internalPrices]);

  const navigate = (page: PageRoute) => {
    setPortalRequestedTab(null);
    setActivePage(page);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToHomeNews = () => {
    setPortalRequestedTab(null);
    setActivePage('home');
    setTimeout(() => {
      const el = document.getElementById('tin-tuc');
      if (el) {
        el.scrollIntoView({behavior: 'smooth'});
      }
    }, 60);
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct({...product, priceVnd: null});
    navigate('product-detail');
  };

  const handleGoToGeneralContact = () => {
    setQuoteProduct('Tư vấn chung');
    setQuoteMessage('');
    navigate('contact');
  };

  const handleExploreProductsFromHome = () => {
    const el = document.getElementById('tim-kiem-san-pham');
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    } else {
      navigate('products');
    }
  };

  const heroSlides = [
    {
      src: '/src/assets/images/hero_le_trung_thien_1796193456495.jpg',
      altEn: 'Vietnamese tropical fruits and Le Trung Thien soft-dried fruit products',
      altVi: 'Trái cây nhiệt đới Việt Nam và các sản phẩm trái cây sấy dẻo Lê Trung Thiên',
    },
    {
      src: '/src/assets/images/about_factory_production_1796193457663.jpg',
      altEn: 'Le Trung Thien Co., Ltd production facility',
      altVi: 'Nhà máy sản xuất Công ty TNHH Lê Trung Thiên',
    },
    {
      src: '/src/assets/images/product_xoai_say_deo_1796193455999.jpg',
      altEn: 'Le Trung Thien soft-dried mango',
      altVi: 'Xoài sấy dẻo Lê Trung Thiên',
    },
  ];
  const currentHeroSlide = heroSlides[heroSlideIdx] || heroSlides[0];

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setUnauthorizedEmail(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A261B]">
      <Navbar
        activePage={activePage}
        onNavigate={navigate}
        isAuthenticated={Boolean(currentUser)}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            {/* Storefront Hero Banner + Original Story (vietnamdriedfruits.vn layout) */}
            <section className="bg-[#FAF9F4] border-b border-[#E7EBE0]">
              {/* Wide Banner Showcase */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
                <div className="relative h-[260px] sm:h-[380px] lg:h-[440px] rounded-2xl overflow-hidden border border-[#E2E6DA] bg-[#EEF1E8]">
                  <img
                    src={currentHeroSlide.src}
                    alt={
                      lang === 'en'
                        ? currentHeroSlide.altEn
                        : currentHeroSlide.altVi
                    }
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-4 px-4 sm:px-6 flex items-center justify-between pointer-events-none">
                    <div className="flex items-center gap-1.5 pointer-events-auto">
                      {heroSlides.map((slide, idx) => (
                        <button
                          key={slide.src}
                          type="button"
                          onClick={() => setHeroSlideIdx(idx)}
                          aria-label={`Slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === heroSlideIdx
                              ? 'w-7 bg-[#A7D65E]'
                              : 'w-2 bg-white/75 hover:bg-white'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5 pointer-events-auto">
                      <button
                        type="button"
                        onClick={() =>
                          setHeroSlideIdx(
                            (prev) =>
                              (prev - 1 + heroSlides.length) %
                              heroSlides.length,
                          )
                        }
                        aria-label={
                          lang === 'en' ? 'Previous slide' : 'Ảnh trước'
                        }
                        className="p-2 rounded-lg bg-white/90 text-[#1A261B] hover:bg-white shadow-xs cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHeroSlideIdx(
                            (prev) => (prev + 1) % heroSlides.length,
                          )
                        }
                        aria-label={
                          lang === 'en' ? 'Next slide' : 'Ảnh tiếp theo'
                        }
                        className="p-2 rounded-lg bg-white/90 text-[#1A261B] hover:bg-white shadow-xs cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Centered Original Brand Story Block */}
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 text-center space-y-6">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#315C32]">
                  <Leaf className="w-4 h-4 text-[#8DBF45]" aria-hidden="true" />
                  <span>{displayCompany.companyName}</span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1A261B] leading-[1.15]">
                  {displayCompany.slogan}
                </h1>

                <p className="w-full text-sm sm:text-[15px] text-[#465548] leading-relaxed text-justify space-y-3">
                  {lang === 'en' ? (
                    <>
                      <span className="block text-left font-semibold text-[#1A261B]">
                        Le Trung Thien — letrungthien.com is the official
                        website of the manufacturer Le Trung Thien Co., Ltd.
                      </span>
                      <span className="block">
                        Our team was founded by Assoc. Prof. Dr. Lê Trung Thiên,
                        a lecturer in the Faculty of Food Technology at Nong Lam
                        University – Ho Chi Minh City. Our journey began with a
                        collaborative research project with Prof. Dr. ir.
                        Katleen Raes and other Food Technology professors at
                        Ghent University, Belgium, sponsored by VLIR-UOS. The
                        project focused on increasing the value of fruit and
                        supporting a more sustainable fruit industry through the
                        use of fruit by-products. From this effort, our first two
                        products were dried pomelo peel and dried passion fruit.
                      </span>
                      <span className="block">
                        Guided by our mission to research and develop healthier
                        products while offering greater convenience for modern
                        lifestyles, we continue to expand our production
                        capacity and broaden our product range to cover almost
                        all dried fruits grown in Vietnam. We serve both
                        customers in Vietnam and international markets with
                        products that are natural, distinctive, and more
                        nutritious.
                      </span>
                      <span className="block">
                        With our core value of passion to serve, we are always
                        open to collaboration. Together, we work with our
                        partners to generate the most suitable solutions—helping
                        bring our products closer to consumers.
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="block text-left font-semibold text-[#1A261B]">
                        Lê Trung Thiên — letrungthien.com là trang web chính
                        thức của nhà sản xuất Công ty TNHH Lê Trung Thiên.
                      </span>
                      <span className="block">
                        Đội ngũ của chúng tôi được sáng lập bởi PGS.TS. Lê Trung
                        Thiên, giảng viên Khoa Công nghệ Thực phẩm tại Trường
                        Đại học Nông Lâm TP. Hồ Chí Minh. Hành trình bắt đầu từ
                        dự án nghiên cứu hợp tác với GS.TS. Katleen Raes và các
                        giáo sư Công nghệ Thực phẩm tại Đại học Ghent (Bỉ), do
                        VLIR-UOS tài trợ, tập trung gia tăng giá trị và phát
                        triển bền vững ngành trái cây thông qua tận dụng phụ phẩm
                        từ quả. Hai sản phẩm đầu tiên từ nỗ lực này là vỏ bưởi
                        sấy và chanh dây sấy.
                      </span>
                      <span className="block">
                        Với sứ mệnh nghiên cứu phát triển các sản phẩm lành mạnh
                        và tiện lợi hơn cho lối sống hiện đại, chúng tôi tiếp
                        tục mở rộng năng lực sản xuất và đa dạng hóa danh mục
                        bao phủ hầu hết các loại trái cây sấy tại Việt Nam, phục
                        vụ cả thị trường trong nước và quốc tế bằng những sản
                        phẩm tự nhiên, đặc trưng và giàu dinh dưỡng hơn.
                      </span>
                      <span className="block">
                        Với giá trị cốt lõi là đam mê phục vụ, chúng tôi luôn cởi
                        mở hợp tác cùng các đối tác để tạo ra những giải pháp
                        phù hợp nhất, đưa sản phẩm đến gần hơn với người tiêu
                        dùng.
                      </span>
                    </>
                  )}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleExploreProductsFromHome}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#315C32] hover:bg-[#254726] rounded-xl transition-colors cursor-pointer"
                  >
                    <span>
                      {lang === 'en' ? 'Explore Products' : 'Khám phá sản phẩm'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setQuoteProduct(
                        lang === 'en' ? 'General Consultation' : 'Tư vấn chung',
                      );
                      setQuoteMessage('');
                      navigate('contact');
                    }}
                    className="px-6 py-3 text-sm font-semibold text-[#315C32] bg-white border border-[#CFD9C0] hover:bg-[#F2F7EA] rounded-xl transition-colors cursor-pointer"
                  >
                    {lang === 'en' ? 'Partner With Us' : 'Liên hệ hợp tác'}
                  </button>
                </div>
              </div>
            </section>

            {/* Primary Smart Product Search & Catalog (4-col storefront grid, public prices hidden) */}
            <SmartProductSearch
              products={publicProducts}
              loading={productsLoading}
              onSelectProduct={handleSelectProduct}
              onContact={handleGoToGeneralContact}
            />

            {/* Factory Certifications Section (9 exact certifications) */}
            <CertificationsSection />

            {/* B2B & Sourcing Quick Action Strip (Original copy) */}
            <section className="py-16 bg-white border-t border-[#E7EBE0]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="rounded-2xl bg-[#315C32] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 space-y-3">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {lang === 'en'
                        ? 'Connecting Agricultural Supply Chains & Nationwide Distribution'
                        : 'Kết nối nguồn cung ứng nông sản & hợp tác phân phối toàn quốc'}
                    </h2>
                    <p className="text-sm sm:text-base text-[#DCE7DC] leading-relaxed max-w-2xl">
                      {lang === 'en'
                        ? 'We fulfill wholesale bulk orders, private-label OEM manufacturing, and procure fresh tropical fruits directly from certified orchards and cooperatives.'
                        : 'Chúng tôi cung ứng đơn hàng sỉ, gia công OEM nhãn hiệu riêng và trực tiếp thu mua trái cây tươi từ nhà vườn, hợp tác xã đạt chuẩn chất lượng.'}
                    </p>
                  </div>
                  <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('partners')}
                      className="px-5 py-3 text-sm font-semibold text-[#1A261B] bg-[#A7D65E] hover:bg-[#95C849] rounded-xl transition-colors cursor-pointer"
                    >
                      {lang === 'en'
                        ? 'Explore Partnerships'
                        : 'Tìm hiểu hợp tác'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('suppliers')}
                      className="px-5 py-3 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                    >
                      {lang === 'en' ? 'Fruit Sourcing' : 'Nguồn cung ứng'}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Bottom Home Page News & Updates Section */}
            <NewsSection
              articles={publicNews}
              loading={newsLoading}
              canManage={userCanAccessModule(currentUser, 'news')}
              onManageNews={() => {
                setPortalRequestedTab('news');
                setActivePage('admin');
                window.scrollTo({top: 0, behavior: 'smooth'});
              }}
            />
          </>
        )}

        {activePage === 'about' && (
          <AboutPage
            slogan={displayCompany.slogan}
            onExploreProducts={() => navigate('products')}
            onContact={() => navigate('contact')}
          />
        )}

        {activePage === 'products' && (
          <SmartProductSearch
            products={publicProducts}
            loading={productsLoading}
            onSelectProduct={handleSelectProduct}
            onContact={handleGoToGeneralContact}
            title={
              lang === 'en'
                ? 'Soft-Dried Fruit Product Catalog'
                : 'Danh mục sản phẩm trái cây sấy dẻo'
            }
            subtitle={
              lang === 'en'
                ? 'Quickly search mango, dragon fruit, jackfruit, passion fruit, pomelo peel, soursop, and pineapple varieties by Le Trung Thien Co., Ltd.'
                : 'Tìm kiếm nhanh các dòng xoài, thanh long, mít, chanh dây, vỏ bưởi, mãng cầu, thơm sấy dẻo của Công ty TNHH Lê Trung Thiên.'
            }
          />
        )}

        {activePage === 'product-detail' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            relatedProducts={publicProducts
              .filter((p) => p.id !== selectedProduct.id)
              .slice(0, 3)}
            onBack={() => navigate('products')}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {(activePage === 'suppliers' || activePage === 'admin') && (
          <InternalPortal
            initialTab={
              portalRequestedTab ??
              (activePage === 'suppliers' ? 'suppliers' : 'products')
            }
            authLoading={authLoading}
            currentUser={currentUser}
            unauthorizedEmail={unauthorizedEmail}
            products={internalProducts}
            company={company}
            onLogout={handleLogout}
            onNavigateHomeNews={navigateToHomeNews}
          />
        )}

        {activePage === 'partners' && (
          <PartnersPage
            onRequestPartner={(subject) => {
              setQuoteProduct(subject);
              setQuoteMessage(
                lang === 'en'
                  ? `I would like to discuss partnership regarding: ${subject}.`
                  : `Tôi muốn trao đổi hợp tác về: ${subject}.`,
              );
              navigate('contact');
            }}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage
            company={company}
            products={publicProducts}
            prefilledProduct={quoteProduct}
            prefilledMessage={quoteMessage}
          />
        )}
      </main>

      <Footer
        company={company}
        onNavigate={navigate}
        onNavigateNews={navigateToHomeNews}
      />
    </div>
  );
}
