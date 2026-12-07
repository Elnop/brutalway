export function RouteError() {
  return (
    <div className="container" role="alert">
      <p>Could not load the graph page.</p>
      <button type="button" onClick={() => window.location.reload()}>
        Reload
      </button>
    </div>
  );
}
