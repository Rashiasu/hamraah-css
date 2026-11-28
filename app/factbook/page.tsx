import FactbookView from "./FactbookView";

export const metadata = { title: "My factbook", description: "Your saved factbook points, grouped by topic and ready for CSS essays.", alternates: { canonical: "/factbook" } };

export default function Factbook() {
  return (
    <>
      <header className="stack">
        <div className="eyebrow">My factbook</div>
        <h1>Your points, grouped by topic</h1>
        <p className="muted">Every valid point and every missed point you save from the challenges lands here, ready to use as evidence in essays.</p>
      </header>
      <FactbookView />
    </>
  );
}
