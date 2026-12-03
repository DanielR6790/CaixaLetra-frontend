import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../../components/common/Alert.jsx';
import Loading from '../../components/common/Loading.jsx';
import BoardCanvas from '../../components/board/BoardCanvas.jsx';
import { elementToNode } from '../../utils/boardElements.js';
import { getSharedBoard } from '../../services/projectService.js';

const noop = () => {};

export default function SharedBoardPage() {
  const { token } = useParams();
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getSharedBoard(token).then((data) => active && setPayload(data)).catch((err) => active && setError(err.message));
    return () => { active = false; };
  }, [token]);

  if (error) return <main className="main-content"><Alert type="error">{error}</Alert><Link to="/" className="btn btn-ghost">Ir para o início</Link></main>;
  if (!payload) return <div className="main-content"><Loading label="Abrindo quadro compartilhado…" /></div>;

  const nodes = payload.elements.map(elementToNode);
  const edges = payload.connections.map((connection) => ({ id: connection.id, source: connection.sourceId, target: connection.targetId, type: 'floating' }));

  return <div className="board-page">
    <header className="board-bar shared-board-bar">
      <h1 className="board-title" title={payload.project.name}>{payload.project.name}</h1>
      <span className="shared-board-label">Somente visualização</span>
    </header>
    <BoardCanvas
      readOnly
      boardTheme={payload.project.boardTheme}
      initialViewport={payload.project.viewport}
      onViewportChange={noop}
      nodes={nodes}
      edges={edges}
      onNodesChange={noop}
      onEdgesChange={noop}
      onAddText={noop}
      onUpdateData={noop}
      onConnect={noop}
      onAddImages={noop}
      uploading={0}
      uploadError=""
      onDismissUploadError={noop}
      onUndo={noop}
      onRedo={noop}
      canUndo={false}
      canRedo={false}
      onCopyElements={() => null}
      onPasteElements={() => ({ ok: false })}
      onDuplicate={() => ({ ok: false, empty: true })}
      onGestureStart={noop}
      onGestureEnd={noop}
    />
  </div>;
}
