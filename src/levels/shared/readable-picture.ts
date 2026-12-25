// A picture's labels keep at least 10 px on the screen however small the
// picture is drawn: the svg carries --readable, the font size in its own
// units that comes out at 10 px, and the sheets take max(their own size,
// --readable). A picture drawn large enough is left exactly as it was.
const watched = new WeakSet<SVGSVGElement>();

export function watchReadable(svg: SVGSVGElement): SVGSVGElement {
  if (typeof ResizeObserver === 'undefined' || watched.has(svg)) return svg;
  watched.add(svg);
  // The sheets ask for this mark, never for the style itself: Chrome would then write out the
  // style of everything that moves, the map's labels in every frame.
  svg.dataset.readable = '';
  let connected = false;
  const observer = new ResizeObserver(([entry]) => {
    if (!entry) return;
    if (svg.isConnected) connected = true;
    else if (connected) {
      observer.disconnect();
      return;
    }
    const { width, height } = entry.contentRect;
    const box = svg.viewBox?.baseVal;
    if (!box?.width || !box.height || !width || !height) return;
    const scale = Math.min(width / box.width, height / box.height);
    if (scale > 0) svg.style.setProperty('--readable', `${10 / scale}px`);
  });
  observer.observe(svg);
  return svg;
}
