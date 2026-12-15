(function (global) {
  let mermaidPromise;
  let diagramId = 0;

  function loadMermaid() {
    if (!mermaidPromise) {
      mermaidPromise = import('/static/vendor/mermaid/mermaid.esm.min.mjs')
        .then(({ default: mermaid }) => {
          mermaid.initialize({
            startOnLoad: false,
            theme: 'dark',
            securityLevel: 'strict',
            suppressErrorRendering: true,
            htmlLabels: false,
            secure: [
              'secure',
              'securityLevel',
              'startOnLoad',
              'maxTextSize',
              'maxEdges',
              'suppressErrorRendering',
              'htmlLabels',
            ],
          });
          return mermaid;
        })
        .catch((error) => {
          mermaidPromise = null;
          throw error;
        });
    }
    return mermaidPromise;
  }

  global.renderMermaidDiagrams = async function (root) {
    const blocks = root.querySelectorAll(
      '.markdown-body pre > code.language-mermaid',
    );
    for (const code of blocks) {
      const pre = code.parentElement;
      if (
        pre.dataset.mermaidState ||
        !pre.isConnected ||
        !pre.getClientRects().length
      ) {
        continue;
      }
      pre.dataset.mermaidState = 'rendering';
      pre.setAttribute('aria-busy', 'true');
      let staging;
      try {
        const mermaid = await loadMermaid();
        if (!pre.isConnected || !pre.getClientRects().length) {
          delete pre.dataset.mermaidState;
          continue;
        }
        staging = document.createElement('div');
        staging.className = 'mermaid-staging';
        staging.style.width = `${pre.clientWidth}px`;
        staging.setAttribute('aria-hidden', 'true');
        document.body.append(staging);

        const { svg } = await mermaid.render(
          `viewer-mermaid-${++diagramId}`,
          code.textContent,
          staging,
        );
        if (!pre.isConnected) {
          continue;
        }
        const diagram = document.createElement('div');
        diagram.className = 'mermaid-diagram';
        diagram.setAttribute('role', 'region');
        diagram.setAttribute('aria-label', 'Mermaid diagram');
        diagram.tabIndex = 0;
        diagram.innerHTML = svg;
        pre.replaceWith(diagram);
      } catch (_) {
        if (pre.isConnected) {
          pre.dataset.mermaidState = 'error';
          const message = document.createElement('div');
          message.className = 'mermaid-error';
          message.setAttribute('role', 'status');
          message.textContent =
            'Unable to render Mermaid diagram. Source shown below.';
          pre.before(message);
        }
      } finally {
        pre.removeAttribute('aria-busy');
        staging?.remove();
      }
    }
  };
})(window);
