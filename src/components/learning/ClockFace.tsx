export function ClockFace({ hour, minutes, description }: {
  hour: number; minutes: number; description: string;
}) {
  return (
    <svg viewBox="-110 -110 220 220" role="img" aria-label={description} direction="ltr">
      <circle r="106" fill="#fff" stroke="#14545c" strokeWidth="4" />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} transform={`rotate(${6 * i})`} y1="-100" y2={i % 5 ? -96 : -91}
          stroke={i % 5 ? "#72868c" : "#13334b"} strokeWidth={i % 5 ? 1 : 3} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const a = i * Math.PI / 6;
        return <text key={i} x={77 * Math.sin(a)} y={-77 * Math.cos(a) + 6}
          textAnchor="middle" fontSize="18" fontWeight="bold" fill="#13334b">{i || 12}</text>;
      })}
      <line transform={`rotate(${hour * 30 + minutes / 2})`} y2="-41" stroke="#13334b" strokeWidth="9" strokeLinecap="round" />
      <line transform={`rotate(${minutes * 6})`} y2="-63" stroke="#ad4317" strokeWidth="4" strokeLinecap="round" />
      <circle r="6" fill="#13334b" />
    </svg>
  );
}
