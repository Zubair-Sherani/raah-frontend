export function PasswordStrengthBar({ value }: { value: string }) {
  const score = [
    value.length >= 8, /[A-Z]/.test(value), /[0-9]/.test(value), /[^A-Za-z0-9]/.test(value),
  ].filter(Boolean).length;
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
  return (
    <div className="flex gap-1 mt-1">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`h-1 flex-1 rounded ${i < score ? colors[score - 1] : 'bg-border'}`} />
      ))}
    </div>
  );
}
