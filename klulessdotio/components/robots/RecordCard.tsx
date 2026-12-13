import { BASIS_NOTE, routeLabel, stageLabel, type MapRecord } from "@/lib/robots/data"

/** One record: who, where, what the source shows, what it doesn't, and the links. Works on the server and in the map panel. */
export function RecordCard({ record, as: Tag = "article" }: { record: MapRecord; as?: "article" | "li" }) {
  const route = routeLabel(record)
  const meta = [record.evidence, record.when].filter(Boolean).join(", ")
  return (
    <Tag className="rb-record">
      <h3 className="rb-record-title">{record.title}</h3>
      <p className="rb-record-meta">
        <span className="rb-stage-pill" data-stage={record.stage}>
          {stageLabel(record.stage)}
        </span>
        {meta ? <span>{meta}</span> : null}
      </p>
      <p>{record.documents}</p>
      {record.unknown ? (
        <p className="rb-record-unknown">
          <span>Not shown: </span>
          {record.unknown}
        </p>
      ) : null}
      {route ? (
        <p className="rb-record-place">
          {route}
          {record.basis ? `. ${BASIS_NOTE[record.basis]}` : null}
        </p>
      ) : record.placeNote ? (
        <p className="rb-record-place">{record.placeNote}</p>
      ) : null}
      {record.sources.length ? (
        <p className="rb-record-sources">
          {record.sources.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </p>
      ) : null}
    </Tag>
  )
}
