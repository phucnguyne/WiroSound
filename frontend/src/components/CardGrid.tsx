import { useState } from "react";

interface Category {
  id: string;
  label: string;
  color: string;
  cover: string;
}

interface CardGridProps {
  categories: Category[];
  title?: string;
}

export default function CardGrid({ categories, title }: CardGridProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section>
      {title && (
        <h2
          className="text-xl font-bold mb-5"
          style={{ color: "#f0f0f0", fontFamily: "'Fraunces', serif", fontStyle: "italic" }}
        >
          {title}
        </h2>
      )}
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}
      >
        {categories.map((cat) => {
          const hovered = hoveredId === cat.id;
          return (
            <button
              key={cat.id}
              className="relative h-20 rounded-lg overflow-hidden cursor-pointer text-left transition-all"
              style={{
                transform: hovered ? "scale(1.03)" : "scale(1)",
                border: hovered ? `1px solid rgba(200,200,200,0.4)` : `1px solid rgba(200,200,200,0.08)`,
                transition: "transform 0.15s ease, border-color 0.15s ease",
              }}
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <div className="absolute inset-0" style={{ backgroundColor: cat.color, opacity: 0.75 }} />
              <img
                src={cat.cover}
                alt={cat.label}
                className="absolute right-0 bottom-0 w-14 h-14 object-cover"
                style={{ transform: "rotate(15deg) translate(4px, 4px)", opacity: 0.6 }}
              />
              <span
                className="absolute top-3 left-3 text-sm font-bold text-white z-10"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
