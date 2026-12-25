import clsx from 'clsx';

type TypographyProps = {
  text: string;
  type: 'heading' | 'subtitle';
};

export default function Typography({ text, type }: TypographyProps) {
  const isHeading = type === 'heading';

  return (
    <h2
      className={clsx(
        'text-foreground font-semibold',
        isHeading
          ? 'text-4xl leading-tight tracking-[-0.03em]'
          : 'text-2xl leading-tight tracking-[-0.022em] sm:text-[1.75rem]'
      )}
    >
      {text}
    </h2>
  );
}
