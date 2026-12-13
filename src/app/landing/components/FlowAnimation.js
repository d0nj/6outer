const strands = Array.from({ length: 108 }, (_, index) => {
  const angle = index * Math.PI / 54;
  const offset = Math.sin(angle * 3);
  return {
    x: 300 + 165 * Math.cos(angle),
    y: 223 + 108 * Math.sin(angle) + 36 * offset,
    rotation: index * 10 / 3 + 35 * offset,
  };
});

export default function FlowAnimation() {
  return (
    <figure className="route-plate min-w-0">
      <svg viewBox="0 0 600 446" role="img" aria-labelledby="route-plate-title">
        <title id="route-plate-title">One request path through 6outer branches to multiple providers.</title>
        <defs>
          <pattern id="routing-dots" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r=".8" fill="currentColor" opacity=".26" />
          </pattern>
        </defs>
        <rect width="600" height="446" fill="url(#routing-dots)" />
        <g fill="none" stroke="currentColor">
          <path d="M0 7h14M7 0v14M586 7h14M593 0v14M0 439h14M7 432v14M586 439h14M593 432v14" />
          <g transform="translate(30 22.3) scale(.9) rotate(-24 300 223)" opacity=".84">
            {strands.map(({ x, y, rotation }, index) => (
              <ellipse key={index} cx={x} cy={y} rx="95" ry="57" transform={`rotate(${rotation} ${x} ${y})`} />
            ))}
          </g>
        </g>
        <g stroke="var(--color-primary)" strokeWidth="3" fill="none">
          <path d="M7 223H593M300 223h40l80-80h173M300 223h40l80 80h173" />
          <path className="signal" stroke="var(--color-bg)" strokeDasharray="6 42" d="M7 223H593" />
          {[143, 223, 303].map(y => <circle key={y} cx="592" cy={y} r="6" fill="var(--color-bg)" />)}
          <circle cx="7" cy="223" r="6" fill="var(--color-primary)" />
        </g>
        <rect x="263" y="197" width="74" height="52" fill="var(--color-primary)" />
        <text x="300" y="231" textAnchor="middle" fill="var(--color-on-primary)" fontFamily="Consolas, monospace" fontWeight="700" fontSize="24">/v1</text>
      </svg>
      <figcaption className="eyebrow mt-4 flex justify-between">
        <span>Fig. 01</span>
        <span>Request path</span>
      </figcaption>
    </figure>
  );
}
