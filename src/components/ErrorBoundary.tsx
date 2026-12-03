import { Component } from 'react';
import type { CSSProperties, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

// Rendered outside ThemeProvider and GlobalStyles, so everything is inline.
const wrap: CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 16,
  padding: 24,
  textAlign: 'center',
  fontFamily: "Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
  color: '#dedede',
  background: '#0e1015',
};

const action: CSSProperties = {
  minHeight: 44,
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0 20px',
  font: 'inherit',
  color: '#dedede',
  textDecoration: 'none',
  background: 'none',
  border: '1px solid rgba(255, 255, 255, 0.32)',
  cursor: 'pointer',
};

/** Last line of defence: an error while rendering shows a way out instead of a blank page. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div role="alert" style={wrap}>
        <p>페이지를 표시하는 중 문제가 생겼습니다.</p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" style={action} onClick={() => window.location.reload()}>
            새로고침
          </button>
          <a href="/" style={action}>
            홈으로
          </a>
        </div>
      </div>
    );
  }
}
