'use client';

export default function Error() {
  return (
    <div className='mx-auto flex max-w-5xl flex-col items-center px-6 py-32 text-center'>
      <h1 className='text-2xl font-semibold tracking-[-0.02em] text-foreground'>
        Error fetching data
      </h1>
      <p className='mt-2 text-muted-foreground'>
        Steam didn&apos;t respond. Please try again in a moment.
      </p>
    </div>
  );
}
