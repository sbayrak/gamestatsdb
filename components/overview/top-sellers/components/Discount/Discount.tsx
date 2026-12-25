import clsx from "clsx";

interface DiscountProps {
  discount_percent: number;
  styles?: string;
}
export default function Discount({ discount_percent, styles }: DiscountProps) {
  return (
    <span
      className={clsx(
        "num inline-block rounded bg-positive/15 px-1.5 py-0.5 text-[0.8125rem] font-semibold text-positive",
        styles,
      )}
    >
      -{discount_percent}%
    </span>
  );
}
