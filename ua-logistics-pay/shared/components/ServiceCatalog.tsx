"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/shared/components/CartProvider";
import { Tilt3D } from "@/shared/components/Tilt3D";
import { categories, type DeliverySpeed, type LogisticsCategory, type LogisticsService, services as fallbackServices, type WeightClass, optionMetadata } from "@/shared/lib/catalog";
import { formatUAH } from "@/shared/lib/format";

type SortMode = "popular" | "price-asc" | "price-desc" | "fast";

type Props = { initialServices?: LogisticsService[] };

const weightFilters: { id: WeightClass; label: string }[] = [
  { id: "light", label: "до 1 кг" },
  { id: "medium", label: "до 10 кг" },
  { id: "heavy", label: "від 11 кг" },
  { id: "pallet", label: "палети" },
];

const optionFilters = [
  { id: "insurance", label: "Є страхування" },
  { id: "courier", label: "Курʼєрський забір" },
  { id: "tracking", label: "Відстеження" },
  { id: "warehouse", label: "Склад" },
  { id: "customs", label: "Митний супровід" },
  { id: "priority", label: "Пріоритетна обробка" },
  { id: "packing", label: "Пакування" },
  { id: "monitoring", label: "Моніторинг" },
];

const speedFilters: { id: DeliverySpeed; label: string }[] = [
  { id: "today", label: "Сьогодні" },
  { id: "tomorrow", label: "1–2 дні" },
  { id: "scheduled", label: "За графіком" },
  { id: "international", label: "Міжнародна" },
];

export function ServiceCatalog({ initialServices }: Props) {
  const allServices = initialServices?.length ? initialServices : fallbackServices;
  const [activeCategory, setActiveCategory] = useState<"all" | LogisticsCategory>("all");
  const [query, setQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(10000);
  const [sortMode, setSortMode] = useState<SortMode>("popular");
  const [selectedWeights, setSelectedWeights] = useState<WeightClass[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [selectedSpeeds, setSelectedSpeeds] = useState<DeliverySpeed[]>([]);
  const { addToCart, count } = useCart();
  const [selectedServiceForModal, setSelectedServiceForModal] = useState<LogisticsService | null>(null);
  const [modalOptions, setModalOptions] = useState<string[]>([]);

  const handleAddClick = (service: LogisticsService) => {
    if (service.options && service.options.length > 0) {
      setSelectedServiceForModal(service);
      setModalOptions([]);
    } else {
      addToCart(service, []);
    }
  };

  const toggleWeight = (id: WeightClass) => setSelectedWeights((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const toggleOption = (id: string) => setSelectedOptions((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const toggleSpeed = (id: DeliverySpeed) => setSelectedSpeeds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allServices
      .filter((service) => {
        const matchesCategory = activeCategory === "all" || service.category === activeCategory;
        const searchable = `${service.titleUa} ${service.titleEn} ${service.descriptionUa} ${service.descriptionEn} ${service.badges.join(" ")}`.toLowerCase();
        const matchesQuery = !q || searchable.includes(q);
        const matchesPrice = service.price <= maxPrice;
        const matchesWeight = selectedWeights.length === 0 || selectedWeights.includes(service.weightClass);
        const matchesOptions = selectedOptions.length === 0 || selectedOptions.every((option) => service.options.includes(option));
        const matchesSpeed = selectedSpeeds.length === 0 || selectedSpeeds.includes(service.speed);
        return matchesCategory && matchesQuery && matchesPrice && matchesWeight && matchesOptions && matchesSpeed;
      })
      .sort((a, b) => {
        if (sortMode === "price-asc") return a.price - b.price;
        if (sortMode === "price-desc") return b.price - a.price;
        if (sortMode === "fast") return a.etaUa.localeCompare(b.etaUa, "uk");
        return allServices.indexOf(a) - allServices.indexOf(b);
      });
  }, [activeCategory, allServices, maxPrice, query, selectedOptions, selectedSpeeds, selectedWeights, sortMode]);

  const resetFilters = () => {
    setActiveCategory("all");
    setQuery("");
    setMaxPrice(10000);
    setSelectedWeights([]);
    setSelectedOptions([]);
    setSelectedSpeeds([]);
    setSortMode("popular");
  };

  return (
    <div className="catalog-market-page">
      <section className="catalog-topbar">
        <div>
          <div className="section-kicker">Каталог послуг</div>
          <h1>Усі логістичні рішення NexRoute</h1>
          <p>Послуги завантажуються з PostgreSQL, а за відсутності підключення використовується локальний каталог.</p>
        </div>
        <div className="catalog-search-wrap">
          <span>⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Знайти послугу, маршрут або опцію..." aria-label="Пошук послуг" />
        </div>
        <Link className="cart-count-button" href="/checkout">Кошик · {count}</Link>
      </section>

      <section className="category-ribbon" aria-label="Категорії послуг">
        {categories.map((category) => (
          <button type="button" className={activeCategory === category.id ? "market-tab active" : "market-tab"} key={category.id} onClick={() => setActiveCategory(category.id)}>
            {category.titleUa}<span>{category.titleEn}</span>
          </button>
        ))}
        <label className="sort-pill"><span>↕ Сортування:</span><select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}><option value="popular">популярне</option><option value="price-asc">ціна ↑</option><option value="price-desc">ціна ↓</option><option value="fast">термін</option></select></label>
      </section>

      <section className="market-layout">
        <aside className="filter-sidebar" aria-label="Фільтрація послуг">
          <div className="filter-heading"><h2>Фільтрація</h2><button type="button" onClick={resetFilters}>Скинути</button></div>
          <div className="filter-block"><h3>Популярні запити</h3>{optionFilters.map((item) => <label className="check-line" key={item.id}><input type="checkbox" checked={selectedOptions.includes(item.id)} onChange={() => toggleOption(item.id)} /><span>{item.label}</span></label>)}</div>
          <div className="filter-block"><h3>Габарити</h3>{weightFilters.map((item) => <label className="check-line" key={item.id}><input type="checkbox" checked={selectedWeights.includes(item.id)} onChange={() => toggleWeight(item.id)} /><span>{item.label}</span></label>)}</div>
          <div className="filter-block"><h3>Термін доставки</h3>{speedFilters.map((item) => <label className="check-line" key={item.id}><input type="checkbox" checked={selectedSpeeds.includes(item.id)} onChange={() => toggleSpeed(item.id)} /><span>{item.label}</span></label>)}</div>
          <div className="filter-block"><h3>Ціна до</h3><div className="price-boxes"><span>0 грн</span><strong>{formatUAH(maxPrice)}</strong></div><input className="price-slider" type="range" min="100" max="10000" step="100" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} /></div>
        </aside>

        <div className="market-results">
          <div className="results-heading"><div><h2>{activeCategory === "all" ? "Усі послуги" : categories.find((item) => item.id === activeCategory)?.titleUa}</h2><p>Знайдено {filteredServices.length} послуг · ціни в грн / UAH</p></div><Link className="secondary small" href="/tracking">Перевірити трекінг</Link></div>
          {filteredServices.length === 0 ? (
            <div className="market-empty">
              <div className="empty-3d-box">⌁</div>
              <h3>За цими параметрами послуги не знайдено</h3>
              <p>Змініть категорію, бюджет або вимкніть частину фільтрів.</p>
              <button className="primary small" type="button" onClick={resetFilters}>Показати всі послуги</button>
            </div>
          ) : (
            <div className="market-grid">
              {filteredServices.map((service) => (
                <Tilt3D key={service.id}>
                  <article className={`market-card accent-${service.accent}`} style={{ height: "100%", margin: 0 }}>
                    <div className="service-visual-3d" aria-hidden="true">
                      <span>{service.icon}</span>
                    </div>
                    <div className="badges">
                      {service.badges.slice(0, 3).map((badge) => (
                        <span key={badge}>{badge}</span>
                      ))}
                    </div>
                    <h3>{service.titleUa}</h3>
                    <p>{service.descriptionUa}</p>
                    <small>{service.titleEn}</small>
                    <div className="service-meta">
                      <span>Термін: <strong>{service.etaUa}</strong></span>
                      <span>Валюта: <strong>UAH</strong></span>
                    </div>
                    <div className="card-bottom">
                      <div>
                        <strong>від {formatUAH(service.price)}</strong>
                        <span>{service.etaUa}</span>
                      </div>
                      <button className="primary small" type="button" onClick={() => handleAddClick(service)}>Додати</button>
                    </div>
                  </article>
                </Tilt3D>
              ))}
            </div>
          )}
          <div className="center-actions"><Link className="primary" href="/checkout">Перейти до оформлення</Link><Link className="secondary" href="/account">Відкрити кабінет</Link></div>
        </div>
      </section>

      {/* Service Options Modal */}
      {selectedServiceForModal && (
        <div className="options-modal-overlay no-print">
          <div className="options-modal-box">
            <button className="modal-close-btn" onClick={() => setSelectedServiceForModal(null)} aria-label="Закрити">×</button>
            <div className="modal-header">
              <span className="modal-icon">{selectedServiceForModal.icon}</span>
              <div>
                <h3>Налаштування послуги</h3>
                <p>{selectedServiceForModal.titleUa}</p>
              </div>
            </div>
            
            <p className="modal-desc">Оберіть додаткові опції для розширення логістичного рішення:</p>

            <div className="modal-options-list">
              {selectedServiceForModal.options.map((optId) => {
                const opt = optionMetadata[optId];
                if (!opt) return null;
                const isChecked = modalOptions.includes(optId);
                return (
                  <label className="modal-option-row" key={optId}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        setModalOptions(curr => 
                          curr.includes(optId) ? curr.filter(id => id !== optId) : [...curr, optId]
                        );
                      }}
                    />
                    <div className="option-row-info">
                      <strong>{opt.labelUa}</strong>
                      <span>{opt.labelEn}</span>
                    </div>
                    <strong className="option-row-price">+{formatUAH(opt.price)}</strong>
                  </label>
                );
              })}
            </div>

            <div className="modal-price-summary">
              <div className="summary-line">
                <span>Базовий тариф:</span>
                <span>{formatUAH(selectedServiceForModal.price)}</span>
              </div>
              <div className="summary-line">
                <span>Додаткові опції:</span>
                <span>+{formatUAH(modalOptions.reduce((sum, id) => sum + (optionMetadata[id]?.price || 0), 0))}</span>
              </div>
              <div className="summary-line total-line">
                <span>Загальна вартість:</span>
                <strong>{formatUAH(selectedServiceForModal.price + modalOptions.reduce((sum, id) => sum + (optionMetadata[id]?.price || 0), 0))}</strong>
              </div>
            </div>

            <button
              className="pay-button"
              type="button"
              onClick={() => {
                addToCart(selectedServiceForModal, modalOptions);
                setSelectedServiceForModal(null);
              }}
            >
              Додати до кошика
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
