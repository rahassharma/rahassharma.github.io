import { useEffect, useRef, useState } from 'react';
import { Box, Minus, Plus, RotateCcw } from 'lucide-react';
import type { ModelViewerElement } from '@google/model-viewer';
import viewerScript from '@google/model-viewer/dist/model-viewer.min.js?url&no-inline';

let viewerLibrary: Promise<void> | undefined;

function loadViewerLibrary() {
  if (customElements.get('model-viewer')) return Promise.resolve();
  if (!viewerLibrary) {
    viewerLibrary = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = viewerScript;
      const fail = () => {
        window.clearTimeout(timeout);
        script.remove();
        reject(new Error('The model viewer could not be loaded.'));
      };
      const timeout = window.setTimeout(fail, 18_000);
      script.onload = () => {
        window.clearTimeout(timeout);
        if (customElements.get('model-viewer')) resolve();
        else fail();
      };
      script.onerror = fail;
      document.head.appendChild(script);
    }).catch((error: unknown) => {
      viewerLibrary = undefined;
      throw error;
    });
  }
  return viewerLibrary;
}

interface ProjectModelViewerProps {
  src: string;
  title: string;
  poster: string;
  enabled: boolean;
  onEnable: () => void;
  illustrative: boolean;
  caption?: string;
}

/** HTML-based interactive viewer: embed a self-contained interactive HTML scene
 *  (e.g. the detailed ASTRA viewer with Open-case, Explode, labels and animations)
 *  in an iframe. Used whenever the model source URL ends in .html / .htm. */
function HtmlModelViewer({ src, title, poster, enabled, onEnable, illustrative, caption }: ProjectModelViewerProps) {
  const [loaded, setLoaded] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const resetView = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    // Reload the iframe to reset camera/state.
    const url = iframeRef.current!.src;
    iframeRef.current!.src = 'about:blank';
    requestAnimationFrame(() => { iframeRef.current!.src = url; setLoaded(false); });
  };
  return (
    <figure className="project-model">
      <div className="project-model__stage" aria-busy={enabled && !loaded}>
        {enabled && (
          <iframe
            ref={iframeRef}
            className="project-model__canvas"
            title={`Interactive 3D viewer for ${title}`}
            src={src}
            allow="fullscreen"
            loading="eager"
            onLoad={() => setLoaded(true)}
            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
          />
        )}
        {(!enabled || !loaded) && (
          <div className="project-model__placeholder">
            <img src={poster} alt="" loading="lazy" />
            <div className="project-model__start">
              {enabled ? (
                <p role="status">Loading 3D model...</p>
              ) : (
                <button type="button" className="project-action project-action--primary" onClick={onEnable}>
                  <Box size={18} aria-hidden="true" /> Load 3D model
                </button>
              )}
            </div>
          </div>
        )}
        {enabled && loaded && (
          <div className="project-model__controls" role="group" aria-label="Model controls">
            <button type="button" aria-label="Reset 3D view" title="Reset view" onClick={resetView}><RotateCcw size={16} /></button>
          </div>
        )}
      </div>
      <figcaption className="project-model__caption">
        <span>{caption?.trim() || (illustrative ? 'Illustrative reconstruction. Not a measured CAD model.' : 'Interactive project model.')}</span>
        {enabled && loaded && <span className="font-mono-meta">Drag inside the viewer to orbit / Use the on-screen dock for Open-case, Explode, finish and auto-rotate</span>}
      </figcaption>
    </figure>
  );
}

function isHtmlModelSource(src: string): boolean {
  if (!src) return false;
  // data: urls are never html viewers.
  if (src.startsWith('data:')) return false;
  const path = src.split('#')[0].split('?')[0].toLowerCase();
  return path.endsWith('.html') || path.endsWith('.htm');
}

export function ProjectModelViewer(props: ProjectModelViewerProps) {
  if (isHtmlModelSource(props.src)) return <HtmlModelViewer {...props} />;

  const { src, title, poster, enabled, onEnable, illustrative, caption } = props;
  const mountRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [attempt, setAttempt] = useState(0);
  const initialOrbit = illustrative ? '30deg 61deg 82%' : '30deg 61deg auto';

  useEffect(() => {
    const mount = mountRef.current;
    if (!enabled || !mount) return;

    let cancelled = false;
    let viewer: ModelViewerElement | null = null;
    const timeout = window.setTimeout(onError, 25_000);
    setStatus('loading');

    function onLoad() {
      window.clearTimeout(timeout);
      if (cancelled || !viewer) return;
      const { x, y, z } = viewer.getDimensions();
      const size = Math.max(x, y, z);
      setStatus(Number.isFinite(size) && size > 0 ? 'ready' : 'error');
    }

    function onError() {
      window.clearTimeout(timeout);
      if (!cancelled) setStatus('error');
    }

    loadViewerLibrary().then(() => {
      if (cancelled) return;
      viewer = document.createElement('model-viewer');
      viewerRef.current = viewer;
      viewer.setAttribute('alt', `Interactive 3D view of ${title}`);
      viewer.setAttribute('camera-controls', '');
      viewer.setAttribute('camera-orbit', initialOrbit);
      viewer.setAttribute('touch-action', 'pan-y');
      viewer.setAttribute('disable-pan', '');
      viewer.setAttribute('interaction-prompt', 'none');
      viewer.setAttribute('loading', 'eager');
      viewer.setAttribute('shadow-intensity', '0.85');
      viewer.setAttribute('exposure', '1.12');
      viewer.addEventListener('load', onLoad);
      viewer.addEventListener('error', onError);
      viewer.setAttribute('src', attempt ? `${src.split('#')[0]}#retry-${attempt}` : src);
      mount.appendChild(viewer);
    }).catch(onError);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      viewer?.removeEventListener('load', onLoad);
      viewer?.removeEventListener('error', onError);
      viewer?.remove();
      viewerRef.current = null;
    };
  }, [attempt, enabled, initialOrbit, src, title]);

  async function resetView() {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.cameraOrbit = viewer.getCameraOrbit().toString();
    viewer.fieldOfView = `${viewer.getFieldOfView()}deg`;
    await viewer.updateComplete;
    if (viewerRef.current !== viewer) return;
    viewer.cameraOrbit = initialOrbit;
    viewer.fieldOfView = 'auto';
    viewer.jumpCameraToGoal();
  }

  const ready = status === 'ready';

  return (
    <figure className="project-model">
      <div className="project-model__stage" aria-busy={status === 'loading'}>
        <div ref={mountRef} className="project-model__canvas" hidden={!enabled} />
        {!ready && (
          <div className="project-model__placeholder">
            <img src={poster} alt="" loading="lazy" />
            <div className="project-model__start">
              {status === 'error' ? (
                <>
                  <p role="status">The model could not load on this device. The project photo and details are still available.</p>
                  <button type="button" className="project-action project-action--primary" onClick={() => setAttempt((value) => value + 1)}>
                    Retry 3D view
                  </button>
                </>
              ) : enabled ? (
                <p role="status">Loading 3D model...</p>
              ) : (
                <button type="button" className="project-action project-action--primary" onClick={onEnable}>
                  <Box size={18} aria-hidden="true" /> Load 3D model
                </button>
              )}
            </div>
          </div>
        )}
        {ready && (
          <div className="project-model__controls" role="group" aria-label="Model controls">
            <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => viewerRef.current?.zoom(2)}><Plus size={17} /></button>
            <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => viewerRef.current?.zoom(-2)}><Minus size={17} /></button>
            <button type="button" aria-label="Reset 3D view" title="Reset view" onClick={resetView}><RotateCcw size={16} /></button>
          </div>
        )}
      </div>
      <figcaption className="project-model__caption">
        <span>{caption?.trim() || (illustrative ? 'Illustrative reconstruction. Not a measured CAD model.' : 'Interactive project model.')}</span>
        {ready && <span className="font-mono-meta">Drag to orbit / Pinch or use +/- to zoom</span>}
      </figcaption>
    </figure>
  );
}
