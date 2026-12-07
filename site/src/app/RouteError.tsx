export function RouteError() {
  return (
    <div className="container" role="alert">
      <p>Something went wrong while showing the graph.</p>
      <button type="button" onClick={() => window.location.reload()}>
        Reload
      </button>{' '}
      <a href="/graph/">← New analysis</a>
    </div>
  );
}
