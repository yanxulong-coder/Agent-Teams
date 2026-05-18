import { useState } from 'react';
import type { ProductImage } from '../types/productDetail';

const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
];

interface ImageCarouselProps {
  images: ProductImage[];
  productName: string;
  fallbackGradient?: string;
}

export function ImageCarousel({ images, productName, fallbackGradient }: ImageCarouselProps) {
  const [current, setCurrent] = useState(0);

  const displayImages = images.length > 0
    ? images
    : [{ id: 0, product_id: 0, image_url: fallbackGradient || FALLBACK_GRADIENTS[0], is_primary: true, sort_order: 0 }];

  const prev = () => setCurrent((c) => (c === 0 ? displayImages.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === displayImages.length - 1 ? 0 : c + 1));

  const currentImageUrl = displayImages[current].image_url;
  const isGradient = currentImageUrl?.startsWith('linear-gradient');

  return (
    <div className="carousel">
      <div
        className="carousel-slide"
        style={isGradient ? { background: currentImageUrl } : {}}
      >
        {isGradient ? (
          <span className="carousel-char">{productName.charAt(0)}</span>
        ) : (
          <img
            src={currentImageUrl}
            alt={productName}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
      </div>
      {displayImages.length > 1 && (
        <>
          <button className="carousel-arrow carousel-prev" onClick={prev} aria-label="上一张">
            ‹
          </button>
          <button className="carousel-arrow carousel-next" onClick={next} aria-label="下一张">
            ›
          </button>
          <div className="carousel-dots">
            {displayImages.map((_, i) => (
              <span
                key={i}
                className={`carousel-dot ${i === current ? 'active' : ''}`}
                onClick={() => setCurrent(i)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
