import type { Song } from '../types';
import { artFor } from '../utils/art';
import { PlayIcon } from './icons';
import { usePlayerStore } from '../store/usePlayerStore';

interface CardItem {
  id: string;
  name: string;
  desc?: string;
  imageUrl?: string;
  songs?: Song[];
}

interface CardGridProps {
  title: string;
  items: CardItem[];
}

export default function CardGrid({ title, items }: CardGridProps) {
  const { playQueue } = usePlayerStore();
  if (!items.length) return null;

  return (
    <>
      <div className="section-header">
        <div className="section-title">{title}</div>
        <button className="show-all">Show all</button>
      </div>
      <div className="cards-grid" style={{ marginBottom: 32 }}>
        {items.map((item) => (
          <div
            className="card"
            key={item.id}
            onClick={() => item.songs?.length && playQueue(item.songs, 0)}
          >
            <div className="card-art-wrap">
              {item.imageUrl ? (
                <img className="card-art" src={item.imageUrl} alt={item.name} />
              ) : (
                <div className="card-art" style={{ background: artFor(item.id) }} />
              )}
              {item.songs?.length && (
                <button
                  className="card-play"
                  onClick={(e) => { e.stopPropagation(); playQueue(item.songs!, 0); }}
                >
                  <PlayIcon />
                </button>
              )}
            </div>
            <div className="card-name">{item.name}</div>
            {item.desc && <div className="card-desc">{item.desc}</div>}
          </div>
        ))}
      </div>
    </>
  );
}
