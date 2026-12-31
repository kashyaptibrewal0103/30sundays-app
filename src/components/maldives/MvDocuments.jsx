import { useMemo, useState } from "react";
import { Check, Download, FileText } from "lucide-react";
import { C } from "../../data";
import { Row, RowCard, Section } from "../hotel_refined/kit";
import { mvDocs } from "../../data/maldivesDocs";
import { savePdf } from "../../lib/tinyPdf";

// ─── Resort documents ───
// About the resort as a whole, so they sit right under its amenities. A tap
// saves the PDF.
export default function MvDocuments({ resort }) {
  const docs = useMemo(() => mvDocs(resort), [resort]);
  const [saved, setSaved] = useState(null);
  const save = (d) => {
    savePdf(d.bytes, `${resort.name} - ${d.title}.pdf`);
    setSaved(d.key);
    setTimeout(() => setSaved((k) => (k === d.key ? null : k)), 2400);
  };
  return (
    <div data-testid="mv-documents">
      <Section title="Resort documents">
        <RowCard>
          {docs.map((d, i) => (
            <Row key={d.key} Ico={FileText} label={d.title} sub={d.about} last={i === docs.length - 1} onClick={() => save(d)}
              value={saved === d.key
                ? <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "#027A48" }}><Check size={14} strokeWidth={3} /> Saved</span>
                : <Download data-testid={`mv-doc-${d.key}`} aria-label={`Download ${d.title}`} size={18} color="#FD014F" style={{ display: "block" }} />} />
          ))}
        </RowCard>
        <p style={{ margin: "8px 2px 0", fontSize: 11.5, color: C.inact }}>Tap one to download it.</p>
      </Section>
    </div>
  );
}
