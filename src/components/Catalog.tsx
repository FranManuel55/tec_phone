import { useState, useEffect, useMemo, useRef } from 'react';

const PAGE_SIZE = 16;

interface Product {
  disponibilidad: string;
  modelo: string;
  almacenamiento: string;
  color: string;
  precioUSD: string;
  precioARS: string;
  estado: string;
  incluye: string;
  observaciones: string;
  garantia: string;
}

type Category = 'todos' | 'iPhone usado' | 'iPhone nuevo' | 'iPad' | 'MacBook' | 'Apple Watch';

const CATEGORIES: { value: Category; label: string; icon: string }[] = [
  { value: 'todos', label: 'Todos', icon: 'grid' },
  { value: 'iPhone usado', label: 'iPhone usado', icon: 'phone' },
  { value: 'iPhone nuevo', label: 'iPhone nuevo', icon: 'sparkle' },
  { value: 'iPad', label: 'iPad', icon: 'tablet' },
  { value: 'MacBook', label: 'MacBook', icon: 'laptop' },
  { value: 'Apple Watch', label: 'Apple Watch', icon: 'watch' },
];

const CATEGORY_GRADIENTS: Record<Category | string, string> = {
  'iPhone usado': 'from-success/30 to-emerald-700/10',
  'iPhone nuevo': 'from-brand/30 to-brand-2/10',
  'iPad': 'from-brand-2/30 to-brand-3/10',
  'MacBook': 'from-warning/30 to-orange-700/10',
  'Apple Watch': 'from-brand-3/30 to-rose-700/10',
  'todos': 'from-white/10 to-transparent',
};

function CategoryIcon({ name, className = 'w-4 h-4' }: { name: string; className?: string }) {
  switch (name) {
    case 'grid':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'phone':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="6" y="2" width="12" height="20" rx="3" />
          <path d="M11 18h2" strokeLinecap="round" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3v4M12 17v4M5 12H1M23 12h-4M18.36 5.64l-2.83 2.83M8.46 15.54l-2.83 2.83M18.36 18.36l-2.83-2.83M8.46 8.46L5.64 5.64" strokeLinecap="round" />
        </svg>
      );
    case 'tablet':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M11 18h2" strokeLinecap="round" />
        </svg>
      );
    case 'laptop':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="4" width="18" height="12" rx="1.5" />
          <path d="M2 20h20" strokeLinecap="round" />
        </svg>
      );
    case 'watch':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="6" y="6" width="12" height="12" rx="3" />
          <path d="M9 6V3h6v3M9 18v3h6v-3" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

function ProductIcon({ category, className = 'w-12 h-12' }: { category: Category | string; className?: string }) {
  const c = (category || '').toLowerCase();
  if (c.includes('ipad')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M11 18h2" strokeLinecap="round" />
      </svg>
    );
  }
  if (c.includes('macbook')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <rect x="3" y="4" width="18" height="12" rx="1.5" />
        <path d="M2 20h20" strokeLinecap="round" />
      </svg>
    );
  }
  if (c.includes('watch')) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <rect x="6" y="6" width="12" height="12" rx="3" />
        <path d="M9 6V3h6v3M9 18v3h6v-3" strokeLinecap="round" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="6" y="2" width="12" height="20" rx="3" />
      <path d="M11 18h2" strokeLinecap="round" />
    </svg>
  );
}

function parseCSV(csv: string): Product[] {
  const lines = csv.split('\n');
  const products: Product[] = [];

  let currentSection = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));

    if (line.includes('iPhone usados')) { currentSection = 'iPhone usado'; continue; }
    if (line.includes('Dispositivos nuevos')) { currentSection = 'iPhone nuevo'; continue; }
    if (line.includes('iPad')) { currentSection = 'iPad'; continue; }
    if (line.includes('MacBook')) { currentSection = 'MacBook'; continue; }
    if (line.includes('Apple Whatch')) { currentSection = 'Apple Watch'; continue; }

    if (cols.length < 8) continue;
    if (cols[0] === 'DISPONIBILIDAD' || cols[0] === 'Disponibilidad') continue;
    if (cols[2] === 'Modelo' || cols[2] === 'modelo') continue;
    if (!cols[2] || cols[2] === 'Column 10') continue;

    const disponibilidad = cols[0] || cols[1] || '';
    const modelo = cols[2] || '';
    const almacenamiento = cols[3] || cols[4] || '';
    const estadoSection = currentSection;

    let color = '';
    let precioUSD = '';
    let precioARS = '';
    let incluye = '';
    let observaciones = '';
    let garantia = '';

    if (estadoSection === 'iPhone usado') {
      color = cols[5] || '';
      precioUSD = cols[6] || '';
      precioARS = cols[7] || '';
      observaciones = cols[9] || '';
      garantia = '90 días';
    } else if (estadoSection === 'iPhone nuevo') {
      garantia = cols[9] || '12 meses';
      color = cols[4] || '';
      precioUSD = cols[5] || '';
      precioARS = cols[6] || '';
      incluye = cols[11] || cols[10] || '';
    } else if (estadoSection === 'iPad') {
      color = cols[5] || '';
      precioUSD = cols[6] || '';
      precioARS = cols[7] || '';
      incluye = cols[9] || cols[8] || '';
    } else if (estadoSection === 'MacBook') {
      color = cols[5] || '';
      precioUSD = cols[6] || '';
      precioARS = cols[7] || '';
      incluye = cols[9] || cols[8] || '';
    } else if (estadoSection === 'Apple Watch') {
      color = cols[5] || '';
      precioUSD = cols[6] || '';
      precioARS = cols[7] || '';
      incluye = cols[9] || cols[8] || '';
    }

    if (modelo.includes('iPhone') || modelo.includes('MacBook') || modelo.includes('iPad') || modelo.includes('Watch')) {
      products.push({
        disponibilidad,
        modelo,
        almacenamiento,
        color,
        precioUSD,
        precioARS,
        estado: estadoSection,
        incluye,
        observaciones,
        garantia,
      });
    }
  }

  return products;
}

function getCategoryFromModel(modelo: string): Category {
  const m = modelo.toLowerCase();
  if (m.includes('ipad')) return 'iPad';
  if (m.includes('macbook')) return 'MacBook';
  if (m.includes('watch') || m.includes('series')) return 'Apple Watch';
  if (m.includes('nuevo') || m.includes('sellado')) return 'iPhone nuevo';
  if (m.includes('iphone')) return 'iPhone usado';
  return 'iPhone usado';
}

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('todos');
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);
  const [page, setPage] = useState(1);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await fetch(
          'https://docs.google.com/spreadsheets/d/1x1jbj_iCSVWIUlPNKJayLGAFkqSXS6OvkHlrJAIHTI4/export?format=csv&gid=903057699'
        );
        if (!response.ok) throw new Error('Error al cargar el catálogo');
        const text = await response.text();
        const parsed = parseCSV(text);

        const filtered = parsed.filter(p => {
          const cat = getCategoryFromModel(p.modelo);
          return cat !== 'iPhone nuevo' || !p.disponibilidad.includes('Consultar');
        });

        setProducts(filtered);
        setError(null);
      } catch (err) {
        setError('No se pudo cargar el catálogo. Intentá de nuevo más tarde.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.modelo.toLowerCase().includes(search.toLowerCase()) ||
        product.almacenamiento.toLowerCase().includes(search.toLowerCase()) ||
        product.color.toLowerCase().includes(search.toLowerCase());

      const productCategory = getCategoryFromModel(product.modelo);
      const matchesCategory = category === 'todos' || productCategory === category;

      const available = !product.disponibilidad.toLowerCase().includes('vendido') &&
        !product.disponibilidad.toLowerCase().includes('reservado');
      const matchesAvailable = !showOnlyAvailable || available;

      return matchesSearch && matchesCategory && matchesAvailable;
    });
  }, [products, search, category, showOnlyAvailable]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { todos: products.length };
    products.forEach((p) => {
      const c = getCategoryFromModel(p.modelo);
      map[c] = (map[c] || 0) + 1;
    });
    return map;
  }, [products]);

  useEffect(() => {
    setPage(1);
  }, [search, category, showOnlyAvailable]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageEnd = pageStart + PAGE_SIZE;
  const paginatedProducts = filteredProducts.slice(pageStart, pageEnd);

  const goToPage = (n: number) => {
    const next = Math.min(Math.max(1, n), totalPages);
    setPage(next);
    if (gridRef.current) {
      const top = gridRef.current.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | 'gap')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (currentPage > 3) pages.push('gap');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('gap');
    pages.push(totalPages);
    return pages;
  }, [currentPage, totalPages]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="card-premium p-5 animate-pulse">
            <div className="aspect-square bg-white/[0.04] rounded-2xl mb-4"></div>
            <div className="h-4 bg-white/[0.04] rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-white/[0.04] rounded w-1/2 mb-4"></div>
            <div className="h-6 bg-white/[0.04] rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-premium text-center py-16 px-6">
        <div className="w-14 h-14 rounded-full bg-brand-3/15 text-brand-3 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <p className="text-accent/70 mb-5">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-accent text-primary px-6 py-2.5 rounded-full font-medium hover:scale-105 transition-transform"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 space-y-5">
        <div className="relative group">
          <input
            type="text"
            placeholder="Buscar por modelo, almacenamiento o color…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full glass rounded-2xl px-12 py-4 text-accent placeholder-accent/40 focus:outline-none focus:bg-white/[0.07] focus:border-white/30 transition-all"
          />
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-accent/45 group-focus-within:text-accent transition-colors"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-accent/70 hover:text-accent transition-colors"
              aria-label="Limpiar búsqueda"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat.value;
              const count = counts[cat.value] || 0;
              return (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={`relative px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                    active
                      ? 'bg-accent text-primary shadow-lg shadow-white/15'
                      : 'glass text-accent/70 hover:text-accent hover:bg-white/[0.08]'
                  }`}
                >
                  <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                  {cat.label}
                  {count > 0 && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-primary/15 text-primary' : 'bg-white/10 text-accent/60'}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-2 cursor-pointer select-none group">
            <span className="relative inline-block w-9 h-5">
              <input
                type="checkbox"
                checked={showOnlyAvailable}
                onChange={(e) => setShowOnlyAvailable(e.target.checked)}
                className="sr-only peer"
              />
              <span className="absolute inset-0 rounded-full bg-white/10 peer-checked:bg-success transition-colors"></span>
              <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white peer-checked:translate-x-4 transition-transform"></span>
            </span>
            <span className="text-sm text-accent/70 group-hover:text-accent transition-colors">Solo disponibles</span>
          </label>
        </div>
      </div>

      <div ref={gridRef} className="flex items-center justify-between text-sm text-accent/50 mb-5 scroll-mt-24">
        <div>
          {filteredProducts.length > 0 ? (
            <>
              Mostrando <span className="text-accent font-medium">{pageStart + 1}-{Math.min(pageEnd, filteredProducts.length)}</span> de <span className="text-accent font-medium">{filteredProducts.length}</span>
            </>
          ) : (
            <><span className="text-accent font-medium">0</span> productos encontrados</>
          )}
        </div>
        {(search || category !== 'todos' || showOnlyAvailable) && (
          <button
            onClick={() => { setSearch(''); setCategory('todos'); setShowOnlyAvailable(false); }}
            className="text-accent/60 hover:text-accent transition-colors flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {paginatedProducts.map((product, index) => {
          const isAvailable = !product.disponibilidad.toLowerCase().includes('vendido') &&
            !product.disponibilidad.toLowerCase().includes('reservado');
          const isSold = product.disponibilidad.toLowerCase().includes('vendido');
          const productCat = getCategoryFromModel(product.modelo);
          const gradient = CATEGORY_GRADIENTS[productCat] || CATEGORY_GRADIENTS['todos'];

          return (
            <article
              key={`${product.modelo}-${product.almacenamiento}-${index}`}
              className={`product-card p-4 flex flex-col ${!isAvailable ? 'opacity-65' : ''}`}
            >
              <div className={`relative aspect-square rounded-2xl mb-4 overflow-hidden bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                <div className="absolute inset-0 bg-grid opacity-30"></div>
                <div className="text-white/40 group-hover:text-white/60 transition-colors">
                  <ProductIcon category={productCat} className="w-16 h-16" />
                </div>
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  <span className={`text-[10px] px-2 py-1 rounded-full font-medium backdrop-blur-md ${
                    isAvailable
                      ? 'bg-success/20 text-success border border-success/30'
                      : isSold
                      ? 'bg-brand-3/20 text-brand-3 border border-brand-3/30'
                      : 'bg-warning/20 text-warning border border-warning/30'
                  }`}>
                    <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 align-middle ${
                      isAvailable ? 'bg-success' : isSold ? 'bg-brand-3' : 'bg-warning'
                    }`}></span>
                    {product.disponibilidad}
                  </span>
                </div>
                {product.garantia && (
                  <div className="absolute top-3 right-3 glass rounded-full px-2 py-1 text-[10px] font-medium">
                    {product.garantia}
                  </div>
                )}
                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                  <span className="text-[10px] uppercase tracking-wider text-white/50">{productCat}</span>
                </div>
              </div>

              <h3 className="font-display font-semibold text-base mb-1 line-clamp-2 leading-snug">{product.modelo}</h3>

              <div className="flex flex-wrap gap-1.5 mb-3 text-xs">
                {product.almacenamiento && (
                  <span className="px-2 py-0.5 rounded-md bg-white/[0.04] text-accent/70">{product.almacenamiento}</span>
                )}
                {product.color && (
                  <span className="px-2 py-0.5 rounded-md bg-white/[0.04] text-accent/70">{product.color}</span>
                )}
              </div>

              {product.incluye && (
                <p className="text-[11px] text-accent/45 mb-3 line-clamp-1">
                  <span className="text-accent/30">Incluye:</span> {product.incluye}
                </p>
              )}

              <div className="border-t border-white/[0.06] pt-3 mt-auto">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-xl font-display font-bold gradient-text">{product.precioUSD}</span>
                </div>
                {product.precioARS && (
                  <p className="text-xs text-accent/45">{product.precioARS}</p>
                )}
              </div>

              {product.observaciones && product.observaciones !== 'Ninguna' && (
                <div className="mt-3 px-3 py-2 rounded-lg bg-warning/[0.08] border border-warning/20">
                  <p className="text-[11px] text-warning/90 line-clamp-2 flex items-start gap-1.5">
                    <svg className="w-3 h-3 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                    <span>{product.observaciones}</span>
                  </p>
                </div>
              )}

              {isAvailable && (
                <a
                  href={`https://wa.me/5492613305777?text=${encodeURIComponent(`Hola! Me interesa el ${product.modelo} ${product.almacenamiento} ${product.color}`.trim())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/5 hover:bg-accent hover:text-primary border border-white/10 hover:border-accent text-sm font-medium transition-all group/btn"
                >
                  <svg className="w-4 h-4 text-success group-hover/btn:text-primary transition-colors" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Consultar
                </a>
              )}
            </article>
          );
        })}
      </div>

      {totalPages > 1 && (
        <nav className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4" aria-label="Paginación">
          <div className="text-xs text-accent/45 order-2 sm:order-1">
            Página <span className="text-accent font-medium">{currentPage}</span> de <span className="text-accent font-medium">{totalPages}</span>
          </div>
          <div className="flex items-center gap-1.5 order-1 sm:order-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="w-10 h-10 rounded-full glass flex items-center justify-center text-accent/70 hover:text-accent hover:bg-white/[0.08] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-all"
              aria-label="Página anterior"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {pageNumbers.map((p, i) =>
              p === 'gap' ? (
                <span key={`gap-${i}`} className="w-10 h-10 flex items-center justify-center text-accent/40">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => goToPage(p)}
                  className={`min-w-10 h-10 px-3 rounded-full text-sm font-medium transition-all ${
                    p === currentPage
                      ? 'bg-accent text-primary shadow-lg shadow-white/15'
                      : 'glass text-accent/70 hover:text-accent hover:bg-white/[0.08]'
                  }`}
                  aria-current={p === currentPage ? 'page' : undefined}
                  aria-label={`Ir a la página ${p}`}
                >
                  {p}
                </button>
              )
            )}

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="w-10 h-10 rounded-full glass flex items-center justify-center text-accent/70 hover:text-accent hover:bg-white/[0.08] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-all"
              aria-label="Página siguiente"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="hidden sm:block order-3 w-0 sm:w-[140px]"></div>
        </nav>
      )}

      {filteredProducts.length === 0 && (
        <div className="card-premium text-center py-16 px-6">
          <div className="w-14 h-14 rounded-full bg-white/[0.04] flex items-center justify-center mx-auto mb-4 text-accent/50">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <p className="text-accent/70 mb-5">No encontramos productos con esos filtros.</p>
          <button
            onClick={() => { setSearch(''); setCategory('todos'); setShowOnlyAvailable(false); }}
            className="text-sm text-accent hover:text-accent/80 transition-colors underline-offset-4 hover:underline"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      <div className="mt-10 card-premium p-6 md:p-8 text-center relative overflow-hidden">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-brand-2/15 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="relative">
          <p className="text-accent/65 mb-5 max-w-lg mx-auto">
            ¿No encontrás lo que buscás? <span className="text-accent">Contactanos</span> y te conseguimos cualquier modelo.
          </p>
          <a
            href="https://wa.me/5492613305777?text=Hola!%20No%20encontré%20lo%20que%20buscaba%20en%20el%20catálogo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ea152] text-white px-7 py-3.5 rounded-full font-semibold transition-all hover:scale-105 shadow-lg shadow-[#25D366]/20"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Consultar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
