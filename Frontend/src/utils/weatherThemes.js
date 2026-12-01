export const getSuitabilityBadge = (score = 80) => {
  if (score >= 80) {
    return {
      label: 'Great to Visit (80–100)',
      tier: 'Ideal',
      color: '#10b981',
      bgClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      summary: 'Ideal for Outdoor Sightseeing'
    };
  }
  if (score >= 60) {
    return {
      label: 'Good Conditions (60–79)',
      tier: 'Favorable',
      color: '#3b82f6',
      bgClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
      summary: 'Good for City Exploration & Walks'
    };
  }
  if (score >= 40) {
    return {
      label: 'Moderate (40–59)',
      tier: 'Moderate',
      color: '#f59e0b',
      bgClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      summary: 'Overcast / Breezy — Pack a Light Layer'
    };
  }
  return {
    label: 'Pack for Bad Weather (<40)',
    tier: 'Poor',
    color: '#ef4444',
    bgClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    summary: 'Rain / Extreme — Focus on Indoor Cafés & Museums'
  };
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);
};

export const getLocalTodayDateString = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const FALLBACK_PLACE_IMAGE =
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80';
