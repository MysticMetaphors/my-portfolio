import { projects } from "@/lib/content";
import { Arrow } from "./icons";

/**
 * The pocket. The wall shows a copy of it over the flying tiles, so they come
 * from behind it and go back in. The copy has no `onOpen`.
 */
export function FolderFront({ onOpen }: { onOpen?: () => void }) {
  return (
    <div className="folder-front">
      <div className="zip" aria-hidden>
        <div className="zip-teeth" />
        <div className="zip-pull">
          <i />
        </div>
      </div>
      <div className="folder-stitch" aria-hidden />
      <span className="folder-tag" aria-hidden>
        WORK
      </span>
      <div className="folder-label">
        <div>
          <h3>{projects.length} projects</h3>
          <ul>
            {projects.map((p) => (
              <li key={p.name}>{p.shortName ?? p.name}</li>
            ))}
          </ul>
        </div>
        <button type="button" aria-haspopup="dialog" onClick={onOpen}>
          Open folder
          <Arrow className="size-[22px]" />
        </button>
      </div>
    </div>
  );
}
