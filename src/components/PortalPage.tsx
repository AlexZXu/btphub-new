/** Title, main column and optional right rail. The rail drops below the main column on smaller screens. */
export default function PortalPage({
  title,
  aside,
  rail,
  children,
}: {
  title: string;
  /** Small text across from the title. */
  aside?: React.ReactNode;
  rail?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="page">
      <header className="page-head">
        <h1>{title}</h1>
        {aside ? <div className="page-aside">{aside}</div> : null}
      </header>
      {rail ? (
        <div className="page-split">
          <div className="page-col">{children}</div>
          <aside className="page-col">{rail}</aside>
        </div>
      ) : (
        <div className="page-col">{children}</div>
      )}
    </div>
  );
}
