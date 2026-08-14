import type { Song } from '../types';
import { artFor } from '../utils/art';
import { PlayIcon } from './icons';
import { usePlayerStore } from '../store/usePlayerStore';
import s from './CardGrid.module.css';

interface CardItem {
  id: string;
  name: string;
  desc?: string;
  imageUrl?: string;
  songs?: Song[];
}

interface Props {
  title: string;
  items: CardItem[];
}

export default function CardGrid({ title, items }: Props) {
  const { playQueue } = usePlayerStore();
  if (!items.length) return null;

  return (
    <>
      <div className={s.header}>
        <div className={s.title}>{title}</div>
        <button className={s.showAll}>Show all</button>
      </div>
      <div className={s.grid}>
        {items.map((item) => (
          <div
            className={s.card}
            key={item.id}
            onClick={() => item.songs?.length && playQueue(item.songs, 0)}
          >
            <div className={s.artWrap}>
              {item.imageUrl
                ? <img className={s.art} src={item.imageUrl} alt={item.name} />
                : <div className={s.art} style={{ background: artFor(item.id) }} />
              }
              {item.songs?.length && (
                <button
                  className={s.playBtn}
                  onClick={(e) => { e.stopPropagation(); playQueue(item.songs!, 0); }}
                >
                  <PlayIcon />
                </button>
              )}
            </div>
            <div className={s.name}>{item.name}</div>
            {item.desc && <div className={s.desc}>{item.desc}</div>}
          </div>
        ))}
      </div>
    </>
  );
}
