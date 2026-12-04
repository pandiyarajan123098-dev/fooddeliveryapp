import { Star } from 'lucide-react';

export default function RatingStars({ rating = 4.5, count = null, size = 15 }) {
  const rounded = Math.round(Number(rating) * 2) / 2;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontSize: '0.84rem',
        fontWeight: 600,
        color: 'var(--text-primary)',
      }}
      aria-label={`Rated ${rating} out of 5`}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: '#f59e0b' }}>
        {[1, 2, 3, 4, 5].map((idx) => (
          <Star
            key={idx}
            size={size}
            fill={idx <= Math.floor(rounded) ? '#f59e0b' : 'none'}
            stroke="#f59e0b"
            strokeWidth={2}
          />
        ))}
      </span>
      <span>{Number(rating).toFixed(1)}</span>
      {count !== null && (
        <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({count})</span>
      )}
    </span>
  );
}

