export function LilyBloom({ className = "" }: { className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}lily-bloom.png`}
      alt=""
      aria-hidden="true"
      width={439}
      height={431}
      className={`lily-bloom ${className}`}
      draggable={false}
    />
  );
}
