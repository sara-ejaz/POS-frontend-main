import { useTranslation } from '../../hooks/useTranslation';

interface ProductCardProps {
  name: string;
  price: number;
  image: string;
  stockCount: number;
}

export default function ProductCard({ name, price, image, stockCount }: ProductCardProps) {
  const { t } = useTranslation() as any;
  const isOutOfStock = stockCount === 0;
  const isLowStock = stockCount > 0 && stockCount <= 5;

  let stockBadgeInfo = {
    text: `${t('stock') || 'STOCK'}: ${stockCount}`,
    className: 'bg-white/95 text-slate-600 border-slate-200'
  };

  if (isOutOfStock) {
    stockBadgeInfo = {
      text: t('out_of_stock') || 'OUT OF STOCK',
      className: 'bg-red-50 text-red-600 border-red-200 font-semibold'
    };
  } else if (isLowStock) {
    stockBadgeInfo = {
      text: `${t('low_stock') || 'LOW STOCK'}: ${stockCount}`,
      className: 'bg-orange-50 text-orange-600 border-orange-200 font-semibold'
    };
  }

  return (
    <div
      className={`h-3/4 group relative flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1 cursor-pointer ${isOutOfStock ? 'opacity-50 hover:-translate-y-0 hover:shadow-none cursor-not-allowed grayscale-[0.4]' : ''
        }`}
    >
      {/* Top Image Area */}
      <div className="relative aspect-square w-full h-1/2 bg-slate-50 flex  justify-center ">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
        />

        {/* Stock Label */}
        <div className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] tracking-wider border shadow-sm backdrop-blur-sm shadow-black/5 ${stockBadgeInfo.className}`}>
          {stockBadgeInfo.text}
        </div>
      </div>

      {/* Bottom Info Area */}
      <div className="p-4 flex flex-col gap-1.5 bg-white">
        <h3 className="text-[15px] font-semibold text-slate-800 leading-tight line-clamp-2">
          {name}
        </h3>
        <span className="text-lg font-bold text-[#e13a37]">
          ${price.toFixed(2)}
        </span>
      </div>

      {/* Hover Overlay Effect for active items */}
      {!isOutOfStock && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/0 to-black/0 group-hover:from-black/[0.02] pointer-events-none transition-colors" />
      )}
    </div>
  );
}
