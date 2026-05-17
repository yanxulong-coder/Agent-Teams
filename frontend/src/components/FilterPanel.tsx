import { useState } from 'react'

const CATEGORIES = ['数码配件', '电脑外设', '智能穿戴', '智能家居', '手机通讯']

interface FilterPanelProps {
  onFilter: (filters: { category?: string; min_price?: number; max_price?: number }) => void
  onReset: () => void
}

export function FilterPanel({ onFilter, onReset }: FilterPanelProps) {
  const [category, setCategory] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const handleFilter = () => {
    onFilter({
      category: category || undefined,
      min_price: minPrice ? Number(minPrice) : undefined,
      max_price: maxPrice ? Number(maxPrice) : undefined,
    })
  }

  const handleReset = () => {
    setCategory('')
    setMinPrice('')
    setMaxPrice('')
    onReset()
  }

  return (
    <div className="filter-panel">
      <div className="filter-row">
        <select
          className="filter-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">全部分类</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <div className="price-range">
          <input
            type="number"
            className="price-input"
            placeholder="最低价"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            min="0"
          />
          <span className="price-separator">-</span>
          <input
            type="number"
            className="price-input"
            placeholder="最高价"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            min="0"
          />
        </div>

        <div className="filter-actions">
          <button className="btn btn-primary" onClick={handleFilter}>筛选</button>
          <button className="btn btn-secondary" onClick={handleReset}>重置</button>
        </div>
      </div>
    </div>
  )
}
