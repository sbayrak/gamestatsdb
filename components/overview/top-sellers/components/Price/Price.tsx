interface PriceProps {
  /** Original price before the discount (shown struck through). */
  discountedPrice?: number;
  price?: number;
}

export default function Price({ discountedPrice, price }: PriceProps) {
  const hasDiscountedPrice = !!discountedPrice;
  const hasPrice = !!price;

  return (
    <div className="num flex flex-col items-end leading-tight">
      {hasDiscountedPrice && (
        <span className="text-xs text-muted-foreground line-through">
          €{discountedPrice}
        </span>
      )}
      {hasPrice && (
        <span className="font-medium text-foreground">€{price}</span>
      )}
      {!hasPrice && !hasDiscountedPrice && (
        <span className="font-medium text-foreground">Free</span>
      )}
    </div>
  );
}
