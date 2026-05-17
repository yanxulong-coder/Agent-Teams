interface StarRatingProps {
  rating: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  size?: number;
}

export function StarRating({ rating, onChange, readonly = true, size = 18 }: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <span className="star-rating" style={{ fontSize: size }}>
      {stars.map((star) => (
        <span
          key={star}
          className={`star ${star <= rating ? 'filled' : 'empty'} ${!readonly ? 'clickable' : ''}`}
          onClick={() => !readonly && onChange?.(star)}
        >
          {star <= rating ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
}
